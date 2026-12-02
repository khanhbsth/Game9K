# Kiến trúc GAME9K theo mô hình C4

Tài liệu phản ánh **mã nguồn hiện tại**, không coi giao diện mẫu hay kế hoạch sản phẩm là chức năng đã hoàn thành. Các sơ đồ dùng Mermaid và có thể xem trực tiếp trên GitHub. Cập nhật theo mã nguồn ngày 02/12/2026.

## C1 — System context

```mermaid
flowchart LR
    learner["Người học / phụ huynh"]
    creator["Nhà sáng tạo"]
    admin["Quản trị viên / người thẩm định"]
    game9k["GAME9K<br/>Khám phá game, tài khoản và quản trị"]
    auth["Supabase Auth<br/>Xác thực tài khoản"]
    google["Google OAuth<br/>Nhà cung cấp đăng nhập tùy cấu hình"]
    learner -->|"Truy cập, đăng nhập, khám phá"| game9k
    creator -->|"Xem Creator Studio / Launchpad"| game9k
    admin -->|"Sử dụng Admin"| game9k
    game9k -->|"Xác thực, kiểm tra phiên"| auth
    auth -.->|"Đăng nhập Google nếu được cấu hình"| google
```

## C2 — Containers

```mermaid
flowchart TB
    user["Người dùng<br/>Trình duyệt"]
    subgraph system["GAME9K"]
        web["Web app — Next.js / React<br/>Trang công khai, đăng nhập, Passport, Admin"]
        api["API — NestJS<br/>Catalog, tài khoản, quản trị, consent, sessions"]
        db[("PostgreSQL<br/>Dữ liệu ứng dụng")]
    end
    auth["Supabase Auth<br/>Identity và phiên đăng nhập"]
    user -->|"HTTPS / giao diện web"| web
    user -->|"Supabase Auth SDK: đăng nhập"| auth
    web -->|"Cookie phiên, callback và claims"| auth
    web -->|"HTTP API; bearer token khi cần"| api
    user -->|"Admin API qua trình duyệt, nếu cấu hình"| api
    api -->|"Xác minh bearer token qua /auth/v1/user"| auth
    api -->|"SQL / connection pool"| db
```

**Triển khai và giới hạn:** Web app và API có thể triển khai trên Vercel; PostgreSQL là kho dữ liệu ứng dụng được cấu hình cho API. GitHub Pages phục vụ prototype HTML độc lập, không phải web app production. Trên deployment web đã kiểm tra, `NEXT_PUBLIC_GAME9K_API_URL` chưa được cấu hình: catalog báo chưa khả dụng, Admin hiển thị demo và Passport không lấy được `/v1/me` qua biến này. Callback đăng nhập dùng `GAME9K_API_URL` hoặc URL API mặc định riêng. Việc có mã nguồn không đồng nghĩa các kết nối production đều đang hoạt động.

## C3 — Components của Web app

```mermaid
flowchart LR
    browser["Trình duyệt"]
    subgraph web["Next.js web app"]
        nav["SiteHeader<br/>Điều hướng chung"]
        pages["Trang: /, /games, /games/:id,<br/>/games/:id/play"]
        sections["/passport, /launchpad, /creator<br/>Tài khoản / trạng thái trống"]
        login["/login — AuthForm<br/>Password, Magic Link, Google"]
        callback["/auth/callback<br/>Đổi code, đồng bộ tài khoản, redirect"]
        proxy["Proxy + Supabase server client<br/>Làm mới cookie phiên"]
        admin["/admin<br/>Giao diện quản trị client"]
    end
    auth["Supabase Auth"]
    api["GAME9K API"]
    browser --> nav
    browser --> pages
    browser --> sections
    browser --> login
    browser --> admin
    login -->|"SDK đăng nhập / đăng xuất"| auth
    auth -->|"Callback với code"| callback
    callback -->|"Đổi code lấy session"| auth
    callback -->|"GET /v1/me với bearer token"| api
    proxy -->|"Kiểm tra claims / làm mới cookie"| auth
    pages -->|"Catalog nếu cấu hình"| api
    sections -->|"Passport: claims + session"| auth
    sections -->|"Passport: /v1/me nếu cấu hình"| api
    admin -->|"Admin API nếu cấu hình"| api
```

`/launchpad` và `/creator` hiện là trang thông tin với trạng thái trống; chưa có dữ liệu dự án hay biểu mẫu gửi game được kết nối. `/passport` không phải trang quản lý profile hoàn chỉnh: nó hiển thị trạng thái đăng nhập, thông tin tài khoản nếu lấy được, và thông báo chưa có dữ liệu tiến độ. `/admin` có sidebar riêng, dữ liệu demo khi API không kết nối; không nên coi dữ liệu demo là số liệu vận hành.

## C3 — Components của API

```mermaid
flowchart LR
    client["Web / API client"]
    subgraph api["NestJS API — tiền tố /v1"]
        catalog["GameCatalogController"]
        me["MeController"]
        admin["AdminCurationController<br/>RoleManagementController"]
        family["GuardianLinksController<br/>PrivacyConsentsController"]
        sessions["GameSessionsController<br/>GameSessionsService"]
        health["HealthController"]
        guard["OidcAuthGuard<br/>xác minh bearer token"]
        roles["RolesGuard +<br/>RolesAuthorizationService"]
        provision["UserProvisioningService"]
        services["Domain services + SQL pool"]
    end
    auth["Supabase Auth"]
    db[("PostgreSQL")]
    client --> catalog & me & admin & family & sessions & health
    me --> guard
    me --> provision
    admin --> guard & roles
    family --> guard
    sessions --> guard
    guard -->|"GET /auth/v1/user"| auth
    provision --> db
    catalog --> db
    admin --> db
    roles --> db
    family --> services
    sessions --> services
    services --> db
```

Các controller và service đại diện cho các ranh giới mã nguồn; sơ đồ giản lược luồng gọi, không phải mọi endpoint đều yêu cầu cùng guard. Game SDK trong `sdk/` là client tham chiếu cho giao thức game; trang `/play` hiện chỉ thông báo môi trường chơi chưa sẵn sàng, không khẳng định đã có luồng chơi end-to-end production.

## Sau khi đăng nhập: thực tế hiện tại

```mermaid
flowchart TD
    start["/login"] --> choice{"Phương thức"}
    choice -->|"Email + mật khẩu"| password["signInWithPassword"]
    password -->|"Thành công"| home["Trang chủ /"]
    choice -->|"Google / Magic Link / xác nhận email"| cb["/auth/callback?next=/"]
    cb --> exchange{"Đổi code thành session"}
    exchange -->|"Thất bại / thiếu code"| err1["/login?error=auth_callback"]
    exchange -->|"Thành công"| me{"GET /v1/me thành công?"}
    me -->|"Có"| home
    me -->|"Không"| err2["/login?error=provisioning<br/>Có thể đã có session"]
    choice -->|"Đăng ký có session ngay"| stay["Ở /login: thẻ tài khoản<br/>Nút Vào GAME9K → /"]
    home -->|"Chọn Passport trên menu"| passport["/passport"]
```

- **Không tự chuyển tới profile.** Đăng nhập email/mật khẩu thành công chuyển trực tiếp tới `/`. Google, Magic Link và xác nhận email thông thường trở về `/` sau callback và đồng bộ `/v1/me` thành công. Callback hỗ trợ tham số `next` là đường dẫn nội bộ; các nút đăng nhập hiện tạo `next=/`.
- Nếu đăng ký trả session ngay, form giữ người dùng tại `/login` và hiển thị thẻ tài khoản cùng nút **Vào GAME9K**. Khi không có session ngay, người dùng được yêu cầu xác nhận email.
- Callback lỗi đổi code quay về `/login?error=auth_callback`; nếu đồng bộ `/v1/me` lỗi thì quay về `/login?error=provisioning`, dù session có thể đã được tạo. Đăng nhập bằng mật khẩu hiện không gọi bước đồng bộ `/v1/me` trong form trước khi chuyển trang.
- Trang gần nhất với profile là **Passport** (`/passport`), truy cập thủ công từ menu. Chưa có route `/profile` hoặc trang chỉnh sửa hồ sơ riêng. Để tự chuyển sang Passport sau đăng nhập cần thay đổi luồng redirect và xử lý nhất quán các phương thức; đây là đề xuất, không phải hành vi hiện tại.

## Nguồn đối chiếu

- `apps/web/src/app/login/auth-form.tsx`, `apps/web/src/app/auth/callback/route.ts`, `apps/web/src/proxy.ts`
- `apps/web/src/components/site-header.tsx`, `apps/web/src/app/passport/page.tsx`, `apps/web/src/app/launchpad/page.tsx`, `apps/web/src/app/creator/page.tsx`, `apps/web/src/app/admin/page.tsx`
- `apps/api/src/app.module.ts`, `apps/api/src/me.controller.ts`, `apps/api/src/security/oidc-auth.guard.ts`, `apps/api/src/database.pool.ts`
- `sdk/README.md`, `docs/GAME_SESSION_SECURITY_CONTRACT.md`, `docs/TECHNICAL_BLUEPRINT.md`

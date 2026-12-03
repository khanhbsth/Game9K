# Kiểm tra thiết kế GAME9K so với Theme9K

Ngày: 02/12/2026. Phạm vi: mã nguồn web hiện tại và quy tắc Floor trong `skills/hallmark/SKILL.md` của [Theme9K](https://github.com/khanhlegood2/Theme9K). Đây là kiểm tra thủ công theo mã nguồn, **không phải chứng nhận tuân thủ đầy đủ**; chưa chạy `sloplint --render` của Theme9K trên bản build với font production.

## Kết quả tại thời điểm audit ban đầu

| Tiêu chí | Nhận xét | Trạng thái |
|---|---|---|
| Token màu và font | `globals.css` dùng nhiều custom properties, nhưng có cả giá trị màu/font trực tiếp ngoài khối token; cần kiểm tra toàn bộ CSS và các style inline. | Cần khắc phục |
| Focus bàn phím | Có quy tắc `:focus-visible` chung và các quy tắc Admin riêng. Chưa chứng minh mọi widget và mọi trạng thái đều hiển thị focus. | Kiểm tra thêm |
| Reduced motion | Có media query toàn cục và quy tắc Admin. | Có nền tảng; cần kiểm tra các trạng thái |
| Overflow ngang | Có `overflow-x: clip` cho `html, body`. Điều này không thay thế kiểm tra nội dung bị tràn hoặc bị cắt. | Có nền tảng; cần kiểm tra giao diện |
| Nội dung trung thực | Các trang Passport, Launchpad, Creator có trạng thái trống; `/admin` vẫn có dữ liệu mẫu và nhãn demo khi không kết nối API. | Cần phân biệt demo và dữ liệu thật rõ ràng |
| Eyebrow, nhãn viết hoa và metadata nối dấu chấm | Các trang section và đăng nhập còn `.eyebrow`, chuỗi viết hoa và ký tự `·`; Theme9K Floor không cho các mẫu này. | Không đạt |
| Mũi tên dính vào nhãn | Có trong game detail/play và một số liên kết. | Không đạt |
| Heading và action trong màn hình đầu | Chưa xác minh tại 1280 × 800 với font production cho từng trang. | Chưa kiểm tra |
| Responsive 320–1920 | Lần kiểm tra Chromium trước đó dùng font fallback tạm thời, không phải font production. Không thể dùng kết quả đó để kết luận layout cuối cùng hoàn toàn tuân thủ. | Cần kiểm tra lại |
| Lint Theme9K | Chưa chạy lint render của repository tham chiếu; Next.js app không phải một HTML đơn lẻ. | Chưa kiểm tra |
| Tài liệu font | `GAME9K_DESIGN_SYSTEM.md` mô tả Alegreya / Be Vietnam Pro, trong khi `layout.tsx` đang tải Red Hat. | Không nhất quán; cần cập nhật tài liệu hoặc thống nhất quyết định |

## Thứ tự đề xuất ban đầu

1. Hoàn thiện song ngữ trên **toàn bộ** giao diện, gồm menu, đăng nhập, trạng thái lỗi/trống, dữ liệu mẫu Admin và thuộc tính accessibility; lưu lựa chọn, đồng bộ `html lang`, không thay đổi route/API/auth. Không tự dịch dữ liệu do người dùng nhập hoặc API trả về nếu chưa có bản dịch nguồn.
2. Loại bỏ eyebrow và metadata trang trí, chuẩn hóa nhãn và dấu mũi tên, sau đó rà soát token. Bảo toàn nội dung và các thao tác hiện có.
3. Build với font production và kiểm tra desktop/mobile ở các độ rộng trong `AGENTS.md`, kiểm tra keyboard, reduced motion, contrast, trạng thái lỗi và dữ liệu thực. Chạy các kiểm tra Theme9K thích hợp và ghi rõ những điểm không thể chạy.

Báo cáo này không thay đổi giao diện hay tuyên bố hệ thống đã đạt đầy đủ Theme9K.

## Tiến độ sau audit

- Đã bỏ các eyebrow trang trí ở Passport, Launchpad, Creator Studio và form/trang đăng nhập; bỏ kiểu nhấn một đoạn trong tiêu đề đăng nhập.
- Đã bỏ mũi tên dính vào nhãn trong các liên kết catalog, game detail và play. Các liên kết và điểm đến được giữ nguyên.
- Đây mới là một phần khắc phục trên các trang công khai. Admin, metadata nối bằng dấu chấm, token, contrast và các kiểm tra render theo Theme9K vẫn cần rà soát; không tuyên bố tuân thủ toàn bộ.
- Bản build local được kiểm tra bằng font dự phòng do sandbox không truy cập được Google Fonts; cần kiểm tra lại với font production trước khi kết luận về bố cục.
- Admin: bổ sung menu thu gọn có thể mở bằng bàn phím trên điện thoại thay cho việc ẩn toàn bộ điều hướng; loại bỏ chấm trạng thái trang trí và chỉnh màu chữ thông tin môi trường để dễ đọc trên nền sáng. Các thay đổi này chưa thay thế kiểm tra contrast toàn diện.
- Kiểm tra Chromium với font dự phòng cho menu Admin ở cả hai ngôn ngữ tại 320, 375, 414, 768, 1024, 1280, 1440, 1920 px: có thể mở menu bằng Enter, chọn mục và không thấy tràn ngang ở các trường hợp kiểm tra. Cần kiểm tra lại với font production và các trạng thái dữ liệu thực.

### Kiểm tra tiếp theo: contrast và font

- Đã lấy các font biến thể Red Hat Display, Text và Mono từ `google/fonts` để **nạp tạm trong Chromium**, không thêm font vào repository. Đây là cùng họ font được cấu hình, nhưng không phải các tệp/subset Next.js sinh từ Google Fonts trên Vercel; không coi đây là xác minh deployment production.
- Đã kiểm tra 112 tổ hợp gồm 7 trang (`/`, `/games`, `/passport`, `/launchpad`, `/creator`, `/login`, `/admin`), 2 ngôn ngữ và 8 độ rộng 320–1920 px: script không phát hiện tràn ngang document hoặc nhãn điều hướng công khai bị xuống dòng. Các trang game chi tiết và trạng thái dữ liệu API thực chưa được kiểm tra trong lượt này.
- Axe `color-contrast` tại 375 và 1440 px phát hiện eyebrow màu cam của Admin có tỷ lệ 2.55:1. Đã bỏ các eyebrow trang trí của Admin và giữ mã hồ sơ trong nội dung thẩm định. Chạy lại trên 7 mục Admin với 2 ngôn ngữ: không còn lỗi tự động phát hiện; ở 1440 px axe đánh dấu 6 phần tử mỗi màn hình là **cần kiểm tra thủ công**, nên chưa thể kết luận đạt WCAG toàn diện.
- Các trang công khai được kiểm tra tự động ở 375/1440 px trước thay đổi Admin: không có lỗi contrast được axe xác định, nhưng nhiều phần tử được đánh dấu cần kiểm tra thủ công. Trạng thái focus, disabled, lỗi và dữ liệu thực chưa được kiểm tra toàn diện.
- Đã cập nhật tài liệu hệ thống thiết kế cho đúng họ Red Hat và cấu hình subset hiện tại. Theme9K `sloplint --render` và kiểm tra trực tiếp deployment production vẫn chưa được thực hiện.

### Rà soát các kết quả contrast chưa xác định

- Axe không xác định được nền của các liên kết header do pseudo-element tạo đường kẻ trang trí. Đã thay pseudo-element bằng box-shadow; chạy lại axe tại 375/1440 px với 2 ngôn ngữ: không còn kết quả chưa xác định trên header của các trang công khai đã kiểm tra, và không thấy lỗi contrast tự động trên các trang đó.
- Bảy phần tử trên nền lưới trang chủ vẫn cần kiểm tra thủ công vì axe không tính được nền gradient. Tính từ các token được Chromium chuyển sang sRGB: chữ `--color-muted` trên `--color-rule` có tỷ lệ xấp xỉ 5.42:1; trên `--color-paper-hi` khoảng 7.67:1. Đây chỉ là kiểm tra hai màu nền lưới, **không bao phủ đầy đủ** các hiệu ứng phủ trang trí và trạng thái tương tác.
- Sáu biểu tượng Admin và chữ G trong nút Google vẫn được axe đánh dấu không xác định do quá ngắn hoặc không phải văn bản; chúng là hình trang trí bên cạnh nhãn có nghĩa và đã được ẩn khỏi cây accessibility. Kết quả này không chứng minh contrast đồ họa.
- Kiểm tra Tab trên 12 điểm dừng đầu của trang chủ, catalog, đăng nhập và Admin tại 375 px: các control được focus có outline 2px; với `prefers-reduced-motion`, transition được rút ngắn. Đây không phải kiểm tra mọi trạng thái hoặc mọi control.
- Kiểm tra trên bản build local với font Red Hat nạp tạm từ nguồn; chưa xác minh các tệp font và trạng thái thật trên deployment production. `sloplint --render`, tương phản các trạng thái khác và nội dung API thực vẫn còn cần kiểm tra.

### Chạy Theme9K sloplint trên trang chủ

- Đã chạy `sloplint.mjs` từ Theme9K commit `d0c87b1ae5a438892e1b674ded4a7c2ef1b2d9aa` với `--scope page --genre playful --render`, đối chiếu `globals.css`, `page.tsx`, `site-header.tsx` và trang chủ local. Bản build local dùng font dự phòng; đây không phải kiểm tra deployment production hoặc toàn bộ ứng dụng.
- Lần đầu công cụ báo 20 FAIL, 92 REFLEX, 9 WARN. Đã thay các khoảng cách trùng giá trị token bằng `--space-*`, thay hai màu trắng trực tiếp bằng token, dùng outline thay đổi viền cho focus input, bỏ nhãn tagline lặp lại tại header và giảm tracking ở các nhãn tương ứng.
- Sau sửa đổi, cùng phạm vi và cấu hình: **1 FAIL, 94 REFLEX, 8 WARN**. FAIL còn lại là gate 58: 100 từ trên một viewport 1440 px khi cuộn đến y=350. Các REFLEX/WARN chưa được phân loại hoặc xử lý đầy đủ; công cụ báo exit code 1. Số liệu của lint bao gồm phân tích tĩnh CSS kế thừa, không đồng nghĩa từng cảnh báo đều ảnh hưởng style cuối cùng.
- Sau sửa đổi đã chạy typecheck, tests, build với font dự phòng; script Chromium nạp tạm font Red Hat từ nguồn kiểm tra 112 tổ hợp trang/ngôn ngữ/độ rộng không phát hiện tràn ngang hoặc nhãn điều hướng công khai xuống dòng. Tab ở login cho thấy input vẫn có outline 2px. Cần kiểm tra font production và các trạng thái/dữ liệu chưa bao phủ.

### Giảm mật độ và phản hồi khi nhấn

- Đã bỏ phần mô tả bị lặp ở bảng chỉ mục trong hero; ba mô tả vẫn giữ nguyên ở phần nội dung bên dưới, bằng cả hai ngôn ngữ. Đã thêm trạng thái nhấn cho các nút chính; khi bật reduced motion, không dùng chuyển động nhấn/hover.
- Chạy lại cùng lệnh Theme9K sloplint trang chủ: **0 FAIL, 93 REFLEX, 8 WARN**, vẫn exit code 1 vì các mục chưa giải quyết. Trong 93 REFLEX có 86 báo giá trị khoảng cách ngoài thang 4px trong CSS (bao gồm CSS kế thừa), 4 báo selector nhấn màu trong heading, và 3 mục liên quan tỷ lệ chữ, khoảng trống và chiều cao hero khi render. Chưa đánh giá từng mục hay áp dụng waiver; không tuyên bố tuân thủ đầy đủ.
- Đã kiểm tra 112 tổ hợp trang/ngôn ngữ/độ rộng bằng Chromium với font Red Hat nạp tạm; không phát hiện tràn ngang hoặc nhãn nav công khai xuống dòng. Trạng thái nhấn của CTA trang chủ chuyển 1px và về `transform: none` khi bật reduced motion. Build dùng font dự phòng; font production và các trạng thái/dữ liệu khác chưa được kiểm tra đầy đủ.

### Kiểm tra sloplint trang danh mục

- Đã chạy Theme9K commit `d0c87b1ae5a438892e1b674ded4a7c2ef1b2d9aa`, `--scope page --genre playful --render`, đối với `globals.css`, `games/page.tsx`, `site-header.tsx` và `/games` local ở trạng thái API không cấu hình. Build dùng font dự phòng; chưa bao phủ danh mục có dữ liệu thật, production fonts, hay những trang khác.
- Trước sửa: **5 FAIL, 94 REFLEX, 9 WARN**; gate 40 báo viền các trường lọc đạt 2.46:1 so với nền. Đã dùng token màu đậm hơn cho viền input/select và bỏ tagline trang trí trùng lặp ở header danh mục. Sau sửa, cùng lệnh: **1 FAIL, 94 REFLEX, 8 WARN**, exit code 1. Gate 40 không còn báo lỗi; tab qua các trường vẫn có outline 2px.
- FAIL còn lại là gate 54 ở metadata studio/phiên bản trước tiêu đề thẻ game trong mã nguồn. Đây là thông tin phiên bản và nhà phát hành, không đơn thuần là nhãn trang trí; giữ nguyên để tránh làm mất thông tin. Chưa xem xét đầy đủ REFLEX/WARN, chưa tạo waiver và không khẳng định tuân thủ toàn bộ Theme9K. Các kết quả render chỉ phản ánh trạng thái API không cấu hình; các thẻ game có dữ liệu chưa được render trong lần lint này.
- Chromium với font Red Hat nạp tạm không phát hiện tràn ngang trong 112 tổ hợp trang, kích thước và ngôn ngữ đã kiểm tra. Đây không phải kiểm chứng font production hoặc mọi trạng thái.

### Kiểm tra sloplint trang đăng nhập

- Đã chạy Theme9K commit `d0c87b1ae5a438892e1b674ded4a7c2ef1b2d9aa` với `--scope page --genre playful --render` cho `globals.css`, `login/page.tsx`, `login/auth-form.tsx`, `site-header.tsx` và `/login` local. Build dùng font dự phòng, trạng thái chưa đăng nhập; không kiểm tra xác thực thật hay font production.
- Trước sửa: **5 FAIL, 94 REFLEX, 9 WARN**; gate 40 báo viền hai input tương phản 2.46:1. Đã tăng độ tương phản viền input và bỏ tagline trang trí ở header/footer. Sau sửa: **1 FAIL, 94 REFLEX, 9 WARN**, exit code 1. Gate 40 không còn báo lỗi; kiểm tra tab trên login ở 375px vẫn thấy outline 2px trên input.
- FAIL còn lại là gate 58 báo hero có ba khối chữ trước thao tác. Chưa kết luận và chưa xử lý hoặc waiver; REFLEX/WARN cũng chưa được rà soát hết. Kết quả không chứng minh toàn bộ trang hay ứng dụng tuân thủ Theme9K.
- Chromium với font Red Hat nạp tạm không phát hiện tràn ngang trong 112 tổ hợp trang/kích thước/ngôn ngữ đã kiểm tra; không đại diện mọi trạng thái, xác thực thật hay font production.

### Kiểm tra sloplint Admin và viền trường thẩm định

- Đã chạy Theme9K commit `d0c87b1ae5a438892e1b674ded4a7c2ef1b2d9aa` với `--scope page --genre playful --render` trên `globals.css`, `admin/page.tsx`, `admin/admin-client.tsx` và `/admin` local, mặc định là overview demo. Build dùng font dự phòng; không kiểm tra dữ liệu API thật hoặc font production.
- Trước sửa: **3 FAIL, 94 REFLEX, 8 WARN**. Đã thay glyph cài đặt bị tool nhận là emoji bằng glyph trang trí khác (biểu tượng vẫn `aria-hidden`). Sau sửa: **2 FAIL, 94 REFLEX, 8 WARN**, exit code 1. FAIL còn lại gồm gate 54 báo nhãn điểm `/ 5` trong mã nguồn và gate 58 báo 163 từ/viewport ở overview 1440px. Chưa xác định giải pháp hay waiver, chưa phân loại đủ REFLEX/WARN; không tuyên bố tuân thủ đầy đủ.
- Ngoài phạm vi overview của render lint, kiểm tra thủ công review demo thấy viền input/select dùng màu quy tắc nhạt trên panel. Đã tăng tương phản viền bằng token `--color-muted`: phép đo màu sRGB từ Chromium cho 7 trường trên nền panel khoảng **7.67:1** ở 375 và 1440px, hai ngôn ngữ; focus vẫn có outline 2px. Kiểm tra điều hướng Admin 320–1920px hai ngôn ngữ không phát hiện tràn ngang. Các kết quả này không bao phủ mọi trạng thái và dữ liệu thật.

### Trạng thái hồ sơ đang xem trong Admin

- Hàng đợi thẩm định nay đánh dấu hồ sơ hiện đang mở bằng `aria-current`; chữ viết tắt trang trí được ẩn khỏi cây accessibility. Các nút ở overview chỉ điều hướng vào hàng đợi nên không mang trạng thái hiện tại.
- Đã kiểm tra chọn hồ sơ bằng Enter trong demo, cả hai ngôn ngữ tại 375 và 1440px: trạng thái hiện tại chuyển sang đúng hồ sơ, nội dung workbench cập nhật và không phát hiện tràn ngang. Chưa kiểm tra với screen reader thực, dữ liệu API thật hoặc mọi trạng thái; không coi đây là chứng nhận accessibility toàn diện.

### Sloplint các trang Passport, Launchpad và Creator Studio

- Đã chạy Theme9K commit `d0c87b1ae5a438892e1b674ded4a7c2ef1b2d9aa` với `--scope page --genre playful --render`, lần lượt cho `globals.css`, mã trang tương ứng và `site-header.tsx`. Render local ở tiếng Việt, build dùng font dự phòng: Passport chưa đăng nhập, Launchpad trạng thái rỗng và Creator Studio chưa mở gửi hồ sơ. Không kiểm tra nội dung API thực, Passport đã đăng nhập hay font production.
- Kết quả: Passport **0 FAIL, 92 REFLEX, 8 WARN**; Launchpad **0 FAIL, 94 REFLEX, 9 WARN**; Creator Studio **0 FAIL, 93 REFLEX, 9 WARN**. Cả ba lệnh đều trả exit code 1; không suy ra tuân thủ đầy đủ từ số FAIL bằng 0. Mỗi báo cáo có 86 REFLEX gate 24b về khoảng cách ngoài thang 4px và 4 gate 38iii trên CSS chung, bao gồm các khai báo có thể đã bị ghi đè. Các mục khác chưa được phân loại hay waiver; lựa chọn `playful` cũng chưa khẳng định phù hợp với hướng editorial của sản phẩm.
- Đã bổ sung nhãn tiếng Việt cho năm bước thẩm định Creator Studio. Chromium nạp tạm font Red Hat từ nguồn xác nhận nhãn VI/EN và không thấy tràn ngang tại 320, 375, 414, 768, 1024, 1280, 1440, 1920px. Không đại diện mọi trạng thái hoặc font production.

### Cuộn bảng Admin bằng bàn phím

- Đã thêm tên vùng song ngữ, điểm dừng Tab và focus outline cho ba vùng chứa bảng phê duyệt, báo cáo an toàn và nhật ký. Nội dung bảng và quyền thao tác không thay đổi.
- Chromium với dữ liệu demo tại 320 và 375px, hai ngôn ngữ: Tab tới từng vùng, outline 2px và phím mũi tên phải cuộn được bảng; không phát hiện tràn ngang document. Kiểm tra thêm tại 1440px về focus và nhãn. Chưa kiểm tra bằng screen reader, dữ liệu thật hoặc các trình duyệt khác; build dùng font dự phòng.

### Kết quả tìm kiếm trong Admin

- Đã đặt tên song ngữ cho vùng kết quả, liên kết input và bộ lọc với vùng đó bằng `aria-controls`, và đánh dấu vùng đang tải bằng `aria-busy`. Số kết quả được công bố qua vùng trạng thái đã có.
- Kiểm tra DOM Chromium với API giả lập tại 320/1440px, tiếng Việt và tiếng Anh: nhãn, liên kết điều khiển, trạng thái tải và kết quả rỗng đúng; không phát hiện tràn ngang. Chưa kiểm tra với screen reader thực, API xác thực thực tế hoặc font production; không coi đây là chứng nhận accessibility toàn diện.

import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Launchpad | GAME9K", "description": "Follow educational game projects in development on GAME9K Launchpad."} : {"title": "Launchpad | GAME9K", "description": "Theo dõi các dự án game giáo dục đang được phát triển trên GAME9K Launchpad."};
}

export default async function LaunchpadPage() {
  const locale = await getLocale();
  return (
    <main className="shell">
      <SiteHeader active="launchpad">
        <Link className="login-cta" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
      </SiteHeader>
      <section className="catalog-hero">
        <p className="eyebrow">K3 · CREATE</p>
        <h1>Launchpad.</h1>
        <p className="intro">{locale === "en" ? "Follow educational game projects in development: versions, milestones and reviewed evidence." : "Theo dõi các dự án game giáo dục đang được phát triển: phiên bản, milestone và bằng chứng đã được thẩm định."}</p>
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "No projects are displayed" : "Chưa có dự án nào được hiển thị"}</h2>
        <p>{locale === "en" ? "Launchpad only displays projects approved by GAME9K for public viewing. Eligible projects will appear here." : "Launchpad chỉ hiển thị dự án đã được GAME9K duyệt để công khai. Danh sách sẽ xuất hiện tại đây khi có dự án đủ điều kiện."}</p>
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "How does Launchpad work?" : "Launchpad hoạt động như thế nào?"}</h2>
        <ul>
          <li>{locale === "en" ? "Each project is linked to a specific game and studio." : "Mỗi dự án gắn với một game và studio cụ thể."}</li>
          <li>{locale === "en" ? "Progress is recorded by version and milestone, with reviewed evidence." : "Tiến độ được ghi nhận theo phiên bản và milestone, kèm bằng chứng đã được thẩm định."}</li>
          <li>{locale === "en" ? "Public visibility does not mean a project has raised funds." : "Trạng thái công khai không đồng nghĩa với việc dự án đã huy động vốn."}</li>
        </ul>
        <p>{locale === "en" ? "GAME9K does not accept funds, issue tokens or make investment commitments on Launchpad." : "GAME9K không nhận tiền, không phát hành token và không tạo cam kết đầu tư trên Launchpad."}</p>
      </section>
      <footer><span>GAME9K · Launchpad</span><Link href="/creator">Creator Studio</Link></footer>
    </main>
  );
}

import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Launchpad | GAME9K", "description": "Learn about the proposed GAME9K Launchpad for educational game projects."} : {"title": "Launchpad | GAME9K", "description": "Tìm hiểu định hướng Launchpad cho các dự án game giáo dục trên GAME9K."};
}

export default async function LaunchpadPage() {
  const locale = await getLocale();
  return (
    <main className="shell">
      <SiteHeader active="launchpad">
        <Link className="login-cta" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
      </SiteHeader>
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        <div className="section-theme-copy"><h1>Launchpad.</h1>
        <p className="intro">{locale === "en" ? "Learn about the proposed space for educational game projects, their milestones and review process." : "Tìm hiểu định hướng không gian dành cho dự án game giáo dục, các mốc tiến độ và quy trình thẩm định."}</p>
        </div><SectionIllustration variant="launchpad" />
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "Project listings are not available yet" : "Danh sách dự án chưa khả dụng"}</h2>
        <p>{locale === "en" ? "This page is not yet connected to a public project listing. No project data is displayed here." : "Trang này chưa kết nối với danh sách dự án công khai. Hiện chưa có dữ liệu dự án được hiển thị."}</p>
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "Planned approach" : "Định hướng hoạt động"}</h2>
        <ul>
          <li>{locale === "en" ? "Projects are intended to be linked to a specific game and studio." : "Dự án dự kiến gắn với một game và studio cụ thể."}</li>
          <li>{locale === "en" ? "The planned process tracks versions and milestones with reviewed evidence." : "Quy trình dự kiến theo dõi phiên bản và các mốc tiến độ, kèm bằng chứng được thẩm định."}</li>
          <li>{locale === "en" ? "Public visibility does not mean a project has raised funds." : "Trạng thái công khai không đồng nghĩa với việc dự án đã huy động vốn."}</li>
        </ul>
        <p>{locale === "en" ? "GAME9K does not accept funds, issue tokens or make investment commitments on Launchpad." : "GAME9K không nhận tiền, không phát hành token và không tạo cam kết đầu tư trên Launchpad."}</p>
      </section>
      <footer><span>GAME9K · Launchpad</span><Link href="/creator">Creator Studio</Link></footer>
    </main>
  );
}

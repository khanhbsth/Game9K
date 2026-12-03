import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Creator Studio | GAME9K", "description": "Learn about the planned GAME9K game review process."} : {"title": "Creator Studio | GAME9K", "description": "Tìm hiểu quy trình thẩm định game dự kiến của GAME9K."};
}

const pipeline = [
  { code: '01', title: 'Submission', titleVi: 'Gửi hồ sơ', detail: 'Creator cung cấp game, build, mục tiêu học tập và quyền nội dung.' },
  { code: '02', title: 'Screening', titleVi: 'Sàng lọc', detail: 'Kiểm tra hồ sơ, nhóm tuổi, quyền sở hữu và nội dung.' },
  { code: '03', title: 'Expert Review', titleVi: 'Thẩm định chuyên môn', detail: 'Đánh giá giáo dục, an toàn, trải nghiệm và kỹ thuật.' },
  { code: '04', title: 'Approval', titleVi: 'Phê duyệt', detail: 'Phê duyệt hoặc yêu cầu chỉnh sửa kèm checklist.' },
  { code: '05', title: 'Published', titleVi: 'Xuất bản', detail: 'Đưa game vào danh mục và theo dõi chất lượng định kỳ.' },
];

const pipelineEnglish: Record<string, string> = { "01": "The creator provides the game, build, learning goals and content rights.", "02": "Check the submission, age group, ownership and content.", "03": "Assess educational value, safety, experience and technical quality.", "04": "Approve or request changes with a checklist.", "05": "Publish the game in the catalogue and monitor its quality regularly." };

export default async function CreatorPage() {
  const locale = await getLocale();
  return (
    <main className="shell">
      <SiteHeader active="creator">
        <Link className="login-cta" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
      </SiteHeader>
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        <div className="section-theme-copy"><h1>Creator Studio.</h1>
        <p className="intro">{locale === "en" ? "Learn about the planned process for submitting games, receiving feedback and managing versions." : "Tìm hiểu quy trình dự kiến để gửi game, nhận phản hồi và quản lý phiên bản."}</p>
        </div><SectionIllustration variant="creator" />
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "Submissions are not available yet" : "Chưa thể gửi hồ sơ"}</h2>
        <p>{locale === "en" ? "Game submission and submission tracking are not yet available on the web." : "Chức năng gửi và theo dõi hồ sơ game chưa khả dụng trên web."}</p>
      </section>
      <section className="index-list">
        <h2 className="index-heading">{locale === "en" ? "Planned review process" : "Quy trình thẩm định dự kiến"}</h2>
        <ol className="index-steps" role="list">
          {pipeline.map((step) => (
            <li className="index-row" key={step.code}>
              <span className="index-code" aria-hidden="true">{step.code}</span>
              <strong>{locale === "en" ? step.title : step.titleVi}</strong>
              <span>{locale === "en" ? pipelineEnglish[step.code] : step.detail}</span>
            </li>
          ))}
        </ol>
      </section>
      <p className="page-note">{locale === "en" ? "Submitters cannot approve or publish their own submissions. Approval and publication are separate steps performed by someone else." : "Người gửi game không thể tự duyệt hoặc tự xuất bản hồ sơ của mình. Duyệt và xuất bản là hai bước tách biệt, do người khác thực hiện."}</p>
      <footer><span>GAME9K · Creator Studio</span><Link href="/launchpad">Launchpad</Link></footer>
    </main>
  );
}

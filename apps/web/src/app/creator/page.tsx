import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Creator Studio | GAME9K", "description": "Submit games for review and follow feedback in GAME9K’s transparent process."} : {"title": "Creator Studio | GAME9K", "description": "Gửi game để thẩm định và theo dõi phản hồi trong quy trình minh bạch của GAME9K."};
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
      <section className="catalog-hero">
        <h1>Creator Studio.</h1>
        <p className="intro">{locale === "en" ? "Submit games for review, track feedback and manage versions in a transparent process." : "Gửi game để thẩm định, theo dõi phản hồi và quản lý phiên bản trong một quy trình minh bạch."}</p>
      </section>
      <section className="page-panel">
        <h2>{locale === "en" ? "No submissions yet" : "Chưa có hồ sơ nào"}</h2>
        <p>{locale === "en" ? "Game submission is not yet available on the web. When it opens, your submissions and review status will appear here." : "Biểu mẫu gửi game chưa mở trên web. Khi mở, hồ sơ và trạng thái thẩm định của bạn sẽ hiển thị tại đây."}</p>
      </section>
      <section className="index-list">
        <h2 className="index-heading">{locale === "en" ? "Review process" : "Quy trình thẩm định"}</h2>
        {pipeline.map((step) => (
          <div className="index-row" key={step.code}>
            <span className="index-code">{step.code}</span>
            <strong>{locale === "en" ? step.title : step.titleVi}</strong>
            <span>{locale === "en" ? pipelineEnglish[step.code] : step.detail}</span>
          </div>
        ))}
      </section>
      <p className="page-note">{locale === "en" ? "Submitters cannot approve or publish their own submissions. Approval and publication are separate steps performed by someone else." : "Người gửi game không thể tự duyệt hoặc tự xuất bản hồ sơ của mình. Duyệt và xuất bản là hai bước tách biệt, do người khác thực hiện."}</p>
      <footer><span>GAME9K · Creator Studio</span><Link href="/launchpad">Launchpad</Link></footer>
    </main>
  );
}

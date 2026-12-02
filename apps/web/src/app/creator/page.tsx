import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: 'Creator Studio | GAME9K',
  description: 'Gửi game để thẩm định và theo dõi phản hồi trong quy trình minh bạch của GAME9K.',
};

const pipeline = [
  { code: '01', title: 'Submission', detail: 'Creator cung cấp game, build, mục tiêu học tập và quyền nội dung.' },
  { code: '02', title: 'Screening', detail: 'Kiểm tra hồ sơ, nhóm tuổi, quyền sở hữu và nội dung.' },
  { code: '03', title: 'Expert Review', detail: 'Đánh giá giáo dục, an toàn, trải nghiệm và kỹ thuật.' },
  { code: '04', title: 'Approval', detail: 'Phê duyệt hoặc yêu cầu chỉnh sửa kèm checklist.' },
  { code: '05', title: 'Published', detail: 'Đưa game vào danh mục và theo dõi chất lượng định kỳ.' },
];

export default function CreatorPage() {
  return (
    <main className="shell">
      <SiteHeader active="creator">
        <Link className="login-cta" href="/login">Đăng nhập</Link>
      </SiteHeader>
      <section className="catalog-hero">
        <p className="eyebrow">K3 · CREATE</p>
        <h1>Creator Studio.</h1>
        <p className="intro">Gửi game để thẩm định, theo dõi phản hồi và quản lý phiên bản trong một quy trình minh bạch.</p>
      </section>
      <section className="page-panel">
        <h2>Chưa có hồ sơ nào</h2>
        <p>Biểu mẫu gửi game chưa mở trên web. Khi mở, hồ sơ và trạng thái thẩm định của bạn sẽ hiển thị tại đây.</p>
      </section>
      <section className="index-list">
        <h2 className="index-heading">Quy trình thẩm định</h2>
        {pipeline.map((step) => (
          <div className="index-row" key={step.code}>
            <span className="index-code">{step.code}</span>
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
          </div>
        ))}
      </section>
      <p className="page-note">Người gửi game không thể tự duyệt hoặc tự xuất bản hồ sơ của mình. Duyệt và xuất bản là hai bước tách biệt, do người khác thực hiện.</p>
      <footer><span>GAME9K · Creator Studio</span><Link href="/launchpad">Launchpad</Link></footer>
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: 'Launchpad | GAME9K',
  description: 'Theo dõi các dự án game giáo dục đang được phát triển trên GAME9K Launchpad.',
};

export default function LaunchpadPage() {
  return (
    <main className="shell">
      <SiteHeader active="launchpad">
        <Link className="login-cta" href="/login">Đăng nhập</Link>
      </SiteHeader>
      <section className="catalog-hero">
        <p className="eyebrow">K3 · CREATE</p>
        <h1>Launchpad.</h1>
        <p className="intro">Theo dõi các dự án game giáo dục đang được phát triển: phiên bản, milestone và bằng chứng đã được thẩm định.</p>
      </section>
      <section className="page-panel">
        <h2>Chưa có dự án nào được hiển thị</h2>
        <p>Launchpad chỉ hiển thị dự án đã được GAME9K duyệt để công khai. Danh sách sẽ xuất hiện tại đây khi có dự án đủ điều kiện.</p>
      </section>
      <section className="page-panel">
        <h2>Launchpad hoạt động như thế nào?</h2>
        <ul>
          <li>Mỗi dự án gắn với một game và studio cụ thể.</li>
          <li>Tiến độ được ghi nhận theo phiên bản và milestone, kèm bằng chứng đã được thẩm định.</li>
          <li>Trạng thái công khai không đồng nghĩa với việc dự án đã huy động vốn.</li>
        </ul>
        <p>GAME9K không nhận tiền, không phát hành token và không tạo cam kết đầu tư trên Launchpad.</p>
      </section>
      <footer><span>GAME9K · Launchpad</span><Link href="/creator">Creator Studio</Link></footer>
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { AuthForm } from './auth-form';
export const metadata: Metadata = { title: 'Đăng nhập | GAME9K', description: 'Đăng nhập hoặc tạo tài khoản GAME9K bằng email hoặc Google.' };
export default function LoginPage() {
  return <main className="auth-shell">
    <header className="auth-header"><Link className="brand" href="/">GAME9K</Link><span className="tag">KNOW · KINSHIP · CREATE</span></header>
    <section className="auth-layout">
      <div className="auth-story"><p className="eyebrow">YOUR GAME9K PASSPORT</p><h1>Mỗi hành trình<br/><em>bắt đầu từ bạn.</em></h1><p>Đăng nhập để lưu tiến độ, khám phá game được tuyển chọn và kết nối hành trình học tập của bạn.</p><div className="auth-points"><span>01 / Một tài khoản cho hành trình của bạn</span><span>02 / Tiến độ và thành tựu được ghi nhận</span><span>03 / An toàn với Supabase Auth</span></div></div>
      <Suspense fallback={<div className="auth-card">Đang tải biểu mẫu đăng nhập…</div>}><AuthForm /></Suspense>
    </section>
    <footer className="auth-footer"><span>GAME9K · KNOW · KINSHIP · CREATE</span><Link href="/">Quay về trang chủ</Link></footer>
  </main>;
}
import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SiteHeader } from '@/components/site-header';
import { AuthForm } from './auth-form';
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Sign in | GAME9K", "description": "Sign in or create a GAME9K account with email or Google."} : {"title": "Đăng nhập | GAME9K", "description": "Đăng nhập hoặc tạo tài khoản GAME9K bằng email hoặc Google."};
}
export default async function LoginPage() {
  const locale = await getLocale();
  return <main className="auth-shell">
    <SiteHeader><span className="tag">KNOW · KINSHIP · CREATE</span></SiteHeader>
    <section className="auth-layout">
      <div className="auth-story"><p className="eyebrow">YOUR GAME9K PASSPORT</p><h1>{locale === "en" ? <>Every journey<br/><em>starts with you.</em></> : <>Mỗi hành trình<br/><em>bắt đầu từ bạn.</em></>}</h1><p>{locale === "en" ? "Sign in to save your progress, discover curated games and connect your learning journey." : "Đăng nhập để lưu tiến độ, khám phá game được tuyển chọn và kết nối hành trình học tập của bạn."}</p><div className="auth-points"><span>{locale === "en" ? "01 / One account for your journey" : "01 / Một tài khoản cho hành trình của bạn"}</span><span>{locale === "en" ? "02 / Your progress and achievements recorded" : "02 / Tiến độ và thành tựu được ghi nhận"}</span><span>{locale === "en" ? "03 / Secured with Supabase Auth" : "03 / An toàn với Supabase Auth"}</span></div></div>
      <Suspense fallback={<div className="auth-card">{locale === "en" ? "Loading sign-in form…" : "Đang tải biểu mẫu đăng nhập…"}</div>}><AuthForm locale={locale} /></Suspense>
    </section>
    <footer className="auth-footer"><span>GAME9K · KNOW · KINSHIP · CREATE</span><Link href="/">{locale === "en" ? "Back to home" : "Quay về trang chủ"}</Link></footer>
  </main>;
}
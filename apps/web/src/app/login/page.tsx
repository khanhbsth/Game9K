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
    <SiteHeader />
    <section id="main-content" tabIndex={-1} className="auth-layout">
      <div className="auth-story"><h1>{locale === "en" ? <>Every journey<br/>starts with you.</> : <>Mỗi hành trình<br/>bắt đầu từ bạn.</>}</h1><p>{locale === "en" ? "Sign in to your GAME9K account. Learning progress and achievements are not yet available on the web." : "Đăng nhập vào tài khoản GAME9K. Tiến độ và thành tựu học tập chưa khả dụng trên web."}</p><div className="auth-points"><span>{locale === "en" ? "01 / One account for your journey" : "01 / Một tài khoản cho hành trình của bạn"}</span><span>{locale === "en" ? "02 / Explore the game catalogue" : "02 / Khám phá danh mục game"}</span><span>{locale === "en" ? "03 / Sign in with Supabase Auth" : "03 / Đăng nhập bằng Supabase Auth"}</span></div><div className="auth-field-mark" aria-hidden="true"><span /><span /><span /></div></div>
      <Suspense fallback={<div className="auth-card">{locale === "en" ? "Loading sign-in form…" : "Đang tải biểu mẫu đăng nhập…"}</div>}><AuthForm locale={locale} /></Suspense>
    </section>
    <footer className="auth-footer"><span>GAME9K</span><Link href="/">{locale === "en" ? "Back to home" : "Quay về trang chủ"}</Link></footer>
  </main>;
}
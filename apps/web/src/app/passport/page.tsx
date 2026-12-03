import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Passport | GAME9K", "description": "Learn about the planned GAME9K Passport for learning progress and achievements."} : {"title": "Passport | GAME9K", "description": "Tìm hiểu định hướng Passport cho tiến độ học tập và thành tựu trên GAME9K."};
}

type AccountState = { signedIn: boolean; displayName: string | null; unavailable: boolean };

const signedOut: AccountState = { signedIn: false, displayName: null, unavailable: false };

/** Reads the signed-in account from the API. Any failure leaves the page in an explicit state. */
async function loadAccount(): Promise<AccountState> {
  let token: string | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims?.sub) return signedOut;
    const { data: session } = await supabase.auth.getSession();
    token = session.session?.access_token;
  } catch {
    return signedOut;
  }

  const apiBase = process.env.NEXT_PUBLIC_GAME9K_API_URL?.replace(/\/$/, '');
  if (!apiBase || !token) return { signedIn: true, displayName: null, unavailable: true };
  try {
    const response = await fetch(`${apiBase}/v1/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { signedIn: true, displayName: null, unavailable: true };
    const account = await response.json() as { display_name?: unknown };
    const name = typeof account.display_name === 'string' ? account.display_name.trim() : '';
    return { signedIn: true, displayName: name || null, unavailable: false };
  } catch {
    return { signedIn: true, displayName: null, unavailable: true };
  }
}

export default async function PassportPage() {
  const locale = await getLocale();
  const account = await loadAccount();
  return (
    <main className="shell">
      <SiteHeader active="passport">
        <Link className="login-cta" href={account.signedIn ? "/games" : "/login"}>{account.signedIn ? (locale === "en" ? "Explore games" : "Khám phá game") : (locale === "en" ? "Sign in" : "Đăng nhập")}</Link>
      </SiteHeader>
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        <div className="section-theme-copy"><h1>{locale === "en" ? "Your passport." : "Passport của bạn."}</h1>
        <p className="intro">{locale === "en" ? "Passport is intended to bring your learning progress and achievements together in one place." : "Tìm hiểu định hướng Passport cho tiến độ học tập và thành tựu trên GAME9K."}</p>
        </div><SectionIllustration variant="passport" />
      </section>
      {account.signedIn ? (
        <section className="page-panel">
          <h2>{account.displayName ? `${locale === "en" ? "Hello" : "Xin chào"}, ${account.displayName}` : (locale === "en" ? "Your account" : "Tài khoản của bạn")}</h2>
          {account.unavailable ? (
            <p>{locale === "en" ? "GAME9K could not load your account information. Please try again later." : "GAME9K chưa tải được thông tin tài khoản lúc này. Vui lòng thử lại sau."}</p>
          ) : (
            <>
              <p>{locale === "en" ? "Learning progress is not yet connected on this page. XP, levels, learning streaks and badges are not currently displayed." : "Trang này chưa kết nối dữ liệu tiến độ. XP, cấp độ, chuỗi ngày học và huy hiệu hiện chưa được hiển thị."}</p>
              <p>{locale === "en" ? "XP is an internal experience score, not money or an investment asset." : "XP là điểm trải nghiệm nội bộ, không phải tiền hoặc tài sản đầu tư."}</p>
            </>
          )}
        </section>
      ) : (
        <section className="page-panel">
          <h2>{locale === "en" ? "Sign in to view your account" : "Đăng nhập để xem tài khoản"}</h2>
          <p>{locale === "en" ? "Sign in to view your account information. Learning progress and achievements are not yet available on this page." : "Đăng nhập để xem thông tin tài khoản. Tiến độ và thành tựu học tập chưa khả dụng trên trang này."}</p>
          <Link className="primary" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
        </section>
      )}
      <footer><span>GAME9K · Passport</span><Link href="/games">{locale === "en" ? "Explore games" : "Khám phá game"}</Link></footer>
    </main>
  );
}

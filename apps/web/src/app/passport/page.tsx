import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Passport | GAME9K", "description": "Passport records your learning progress, achievements and streak on GAME9K."} : {"title": "Passport | GAME9K", "description": "Passport ghi nhận tiến độ học tập, thành tựu và chuỗi ngày học của bạn trên GAME9K."};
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
        <Link className="login-cta" href="/login">{account.signedIn ? (locale === "en" ? "Account" : "Tài khoản") : (locale === "en" ? "Sign in" : "Đăng nhập")}</Link>
      </SiteHeader>
      <section className="catalog-hero">
        <p className="eyebrow">K2 · KINSHIP</p>
        <h1>{locale === "en" ? "Your passport." : "Passport của bạn."}</h1>
        <p className="intro">{locale === "en" ? "Passport records your learning progress, achievements and learning streak on GAME9K." : "Passport ghi nhận tiến độ học tập, thành tựu và chuỗi ngày học của bạn trên GAME9K."}</p>
      </section>
      {account.signedIn ? (
        <section className="page-panel">
          <h2>{account.displayName ? `${locale === "en" ? "Hello" : "Xin chào"}, ${account.displayName}` : (locale === "en" ? "Your account" : "Tài khoản của bạn")}</h2>
          {account.unavailable ? (
            <p>{locale === "en" ? "GAME9K could not load your account information. Please try again later." : "GAME9K chưa tải được thông tin tài khoản lúc này. Vui lòng thử lại sau."}</p>
          ) : (
            <>
              <p>{locale === "en" ? "No progress data is available. XP, levels, learning streaks and badges will appear here when verified records are available." : "Chưa có dữ liệu tiến độ. XP, cấp độ, chuỗi ngày học và huy hiệu sẽ hiển thị tại đây khi có bản ghi đã được xác thực."}</p>
              <p>{locale === "en" ? "XP is an internal experience score, not money or an investment asset." : "XP là điểm trải nghiệm nội bộ, không phải tiền hoặc tài sản đầu tư."}</p>
            </>
          )}
        </section>
      ) : (
        <section className="page-panel">
          <h2>{locale === "en" ? "Sign in to view Passport" : "Đăng nhập để xem Passport"}</h2>
          <p>{locale === "en" ? "Passport is linked to your GAME9K account. Sign in to view your progress and achievements." : "Passport gắn với tài khoản GAME9K của bạn. Đăng nhập để xem tiến độ và thành tựu của mình."}</p>
          <Link className="primary" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
        </section>
      )}
      <footer><span>GAME9K · Passport</span><Link href="/games">{locale === "en" ? "Explore games" : "Khám phá game"}</Link></footer>
    </main>
  );
}

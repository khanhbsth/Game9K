import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';
import { getLocale } from '@/lib/i18n/server';

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <main className="shell">
      <SiteHeader />
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        <div className="section-theme-copy">
        <h1>{locale === 'en' ? 'Page not found' : 'Không tìm thấy trang'}</h1>
        <p className="intro">{locale === 'en' ? 'This page is unavailable. Check the address or return to the home page.' : 'Trang này không khả dụng. Hãy kiểm tra địa chỉ hoặc quay về trang chủ.'}</p>
        <div className="actions">
          <Link className="primary" href="/">{locale === 'en' ? 'Go to home page' : 'Về trang chủ'}</Link>
          <Link className="login-cta" href="/games">{locale === 'en' ? 'Explore games' : 'Khám phá game'}</Link>
        </div>
        </div><SectionIllustration variant="catalog" />
      </section>
    </main>
  );
}

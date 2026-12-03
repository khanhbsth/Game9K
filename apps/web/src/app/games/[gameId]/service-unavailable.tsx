import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';
import type { Locale } from '@/lib/i18n/server';

export function ServiceUnavailable({ locale }: { locale: Locale }) {
  return (
    <main className="shell">
      <SiteHeader active="discover" />
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        <div className="section-theme-copy">
        <h1>{locale === 'en' ? 'Game information is temporarily unavailable' : 'Thông tin game tạm thời chưa khả dụng'}</h1>
        <p className="intro">{locale === 'en' ? 'We cannot connect to the catalogue right now. Please try again later.' : 'Hiện chưa thể kết nối đến danh mục. Vui lòng thử lại sau.'}</p>
        <div className="actions"><Link className="primary" href="/games">{locale === 'en' ? 'Back to catalogue' : 'Về danh mục game'}</Link></div>
        </div><SectionIllustration variant="catalog" />
      </section>
    </main>
  );
}

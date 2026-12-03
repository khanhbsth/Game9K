import Link from 'next/link';
import type { ReactNode } from 'react';
import { getLocale } from '@/lib/i18n/server';
import { LanguageSwitch } from './language-switch';

export type SiteSection = 'discover' | 'passport' | 'launchpad' | 'creator' | 'admin';

const labels: Record<SiteSection, string> = {
  discover: 'Khám phá',
  passport: 'Passport',
  launchpad: 'Launchpad',
  creator: 'Creator Studio',
  admin: 'Admin',
};

const links: { id: SiteSection; href: string }[] = [
  { id: 'discover', href: '/games' },
  { id: 'passport', href: '/passport' },
  { id: 'launchpad', href: '/launchpad' },
  { id: 'creator', href: '/creator' },
  { id: 'admin', href: '/admin' },
];

/**
 * Shared site header: brand, primary navigation and the page's own actions.
 * `active` marks the current section for assistive technology and styling.
 */
export async function SiteHeader({ active, children }: { active?: SiteSection; children?: ReactNode }) {
  const locale = await getLocale();
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">{locale === 'en' ? 'Skip to content' : 'Chuyển đến nội dung'}</a>
      <Link className="brand" href="/">GAME9K</Link>
      <nav className="site-nav" aria-label={locale === 'en' ? 'Main navigation' : 'Điều hướng chính'}>
        {links.map((link) => (
          <Link key={link.id} href={link.href} aria-current={link.id === active ? 'page' : undefined}>
            {locale === 'en' && link.id === 'discover' ? 'Discover' : labels[link.id]}
          </Link>
        ))}
      </nav>
      <div className="site-actions">{children}<LanguageSwitch locale={locale} /></div>
    </header>
  );
}

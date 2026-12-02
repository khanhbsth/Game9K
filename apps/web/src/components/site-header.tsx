import Link from 'next/link';
import type { ReactNode } from 'react';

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
export function SiteHeader({ active, children }: { active?: SiteSection; children?: ReactNode }) {
  return (
    <header className="site-header">
      <Link className="brand" href="/">GAME9K</Link>
      <nav className="site-nav" aria-label="Điều hướng chính">
        {links.map((link) => (
          <Link key={link.id} href={link.href} aria-current={link.id === active ? 'page' : undefined}>
            {labels[link.id]}
          </Link>
        ))}
      </nav>
      {children ? <div className="site-actions">{children}</div> : null}
    </header>
  );
}

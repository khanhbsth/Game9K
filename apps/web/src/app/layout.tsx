import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Red_Hat_Display, Red_Hat_Text, Red_Hat_Mono } from 'next/font/google';
import './globals.css';
import { getLocale } from '@/lib/i18n/server';

const redHatDisplay = Red_Hat_Display({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-red-hat-display',
});

const redHatText = Red_Hat_Text({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-red-hat-text',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-red-hat-mono',
});

export const metadata: Metadata = { title: 'GAME9K', description: 'Curated educational games and player passport' };

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${redHatDisplay.variable} ${redHatText.variable} ${redHatMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

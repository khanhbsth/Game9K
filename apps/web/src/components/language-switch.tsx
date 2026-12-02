'use client';

import { useState } from 'react';
import type { Locale } from '@/lib/i18n/server';

export function LanguageSwitch({ locale }: { locale: Locale }) {
  const [pending, setPending] = useState(false);
  function change(value: Locale) {
    if (value === locale || pending) return;
    setPending(true);
    document.cookie = `game9k_locale=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
    window.location.reload();
  }
  return <div className="language-switch" role="group" aria-label="Language / Ngôn ngữ">
    <button type="button" lang="vi" aria-pressed={locale === 'vi'} disabled={pending} onClick={() => change('vi')}>Tiếng Việt</button>
    <button type="button" lang="en" aria-pressed={locale === 'en'} disabled={pending} onClick={() => change('en')}>English</button>
  </div>;
}

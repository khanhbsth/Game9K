import type { Locale } from '../../lib/i18n/server';

/** Preserve supplied audience content; localize only an absent value. */
export function audienceText(audience: unknown, locale: Locale): string {
  if (audience == null || audience === '') {
    return locale === 'en' ? 'Audience information is not available.' : 'Chưa có thông tin về đối tượng phù hợp.';
  }
  return typeof audience === 'string' ? audience : JSON.stringify(audience);
}

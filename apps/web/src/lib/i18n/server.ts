import { cookies } from 'next/headers';
export type Locale = 'vi' | 'en';
export async function getLocale(): Promise<Locale> {
  return (await cookies()).get('game9k_locale')?.value === 'en' ? 'en' : 'vi';
}

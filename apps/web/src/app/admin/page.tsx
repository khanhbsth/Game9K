import { getLocale } from '@/lib/i18n/server';
import { AdminPage } from './admin-client';

export default async function Page() {
  return <AdminPage locale={await getLocale()} />;
}

import type { Status, Submission } from './submission-mapping';

/** Filter displayed submissions without changing their source text. */
export function filterSubmissions(items: Submission[], status: Status | 'all', search: string): Submission[] {
  const normalize = (text: string) => text.normalize('NFC').toLowerCase();
  const query = normalize(search.trim());
  return items.filter((item) =>
    (status === 'all' || item.status === status) &&
    normalize(`${item.title} ${item.studio}`).includes(query)
  );
}

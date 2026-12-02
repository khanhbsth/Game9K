import type { Locale } from '../../lib/i18n/server';

export type Status = 'In Review' | 'Changes Requested' | 'Approved' | 'Rejected' | 'Published' | 'Unknown';
export type Submission = { id: string; title: string; studio: string; subject: string; age: string; status: Status; summary: string; objective: string; scores: (number | null)[]; reviewer?: string };

/** Translate only interface fallbacks, never fields supplied by the API. */
export function mapSubmission(row: Record<string, unknown>, locale: Locale): Submission {
  const status = String(row.status ?? '');
  const labels: Record<string, Status> = { submitted: 'In Review', in_review: 'In Review', changes_requested: 'Changes Requested', approved: 'Approved', rejected: 'Rejected', published: 'Published' };
  const goals = Array.isArray(row.learning_goals) ? row.learning_goals : [];
  const tags = Array.isArray(row.subject_tags) ? row.subject_tags : [];
  const history = Array.isArray(row.review_history) ? row.review_history : [];
  // The API orders history newest first; do not attribute an old approval to a later decision.
  const latest = history[0];
  const approval = latest && typeof latest === 'object' && !Array.isArray(latest) ? latest as Record<string, unknown> : undefined;
  const reviewer = approval && ['accept', 'accept_with_conditions'].includes(String(approval.decision)) && typeof approval.reviewer === 'string' && approval.reviewer.trim() ? approval.reviewer : undefined;
  return {
    id: String(row.submission_id), title: String(row.title ?? (locale === 'en' ? 'Untitled game' : 'Game chưa có tên')),
    studio: String(row.studio_name ?? (locale === 'en' ? 'Unverified studio' : 'Studio chưa xác minh')), subject: tags.map(String).join(' · ') || (locale === 'en' ? 'Game submission' : 'Hồ sơ game'),
    age: String((row.audience as Record<string, unknown> | undefined)?.age_band ?? (locale === 'en' ? 'Not specified' : 'Chưa xác định')),
    status: Object.hasOwn(labels, status) ? labels[status] : 'Unknown', summary: String(row.summary ?? row.description ?? (locale === 'en' ? 'No summary provided.' : 'Chưa có phần tóm tắt.')),
    objective: goals.map((goal) => typeof goal === 'string' ? goal : JSON.stringify(goal)).join(' · ') || (locale === 'en' ? 'Learning objective not provided.' : 'Chưa có mục tiêu học tập.'),
    scores: [null, null, null, null, null], reviewer,
  };
}

/** Reject unusable lists instead of enabling actions against missing or duplicate IDs. */
export function mapSubmissionList(payload: unknown, locale: Locale): Submission[] {
  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as Record<string, unknown>).items)) {
    throw new Error('Invalid submissions response.');
  }
  const ids = new Set<string>();
  return ((payload as Record<string, unknown>).items as unknown[]).map((row) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Invalid submissions response.');
    const data = row as Record<string, unknown>;
    const id = data.submission_id;
    if (typeof id !== 'string' || !id.trim() || ids.has(id)) throw new Error('Invalid submissions response.');
    ids.add(id);
    return mapSubmission(data, locale);
  });
}

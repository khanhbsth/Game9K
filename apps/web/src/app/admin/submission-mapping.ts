import type { Locale } from '../../lib/i18n/server';

export type Status = 'In Review' | 'Changes Requested' | 'Approved' | 'Rejected' | 'Published' | 'Unknown';
export type Submission = { id: string; title: string; studio: string; subject: string; age: string; status: Status; summary: string; objective: string; scores: (number | null)[]; reviewer?: string };

/** Translate only interface fallbacks, never fields supplied by the API. */
export function mapSubmission(row: Record<string, unknown>, locale: Locale): Submission {
  const status = String(row.status ?? '');
  const labels: Record<string, Status> = { submitted: 'In Review', in_review: 'In Review', changes_requested: 'Changes Requested', approved: 'Approved', rejected: 'Rejected', published: 'Published' };
  const goals = Array.isArray(row.learning_goals) ? row.learning_goals : [];
  const tags = Array.isArray(row.subject_tags) ? row.subject_tags : [];
  return {
    id: String(row.submission_id), title: String(row.title ?? (locale === 'en' ? 'Untitled game' : 'Game chưa có tên')),
    studio: String(row.studio_name ?? (locale === 'en' ? 'Unverified studio' : 'Studio chưa xác minh')), subject: tags.map(String).join(' · ') || (locale === 'en' ? 'Game submission' : 'Hồ sơ game'),
    age: String((row.audience as Record<string, unknown> | undefined)?.age_band ?? (locale === 'en' ? 'Not specified' : 'Chưa xác định')),
    status: labels[status] ?? 'Unknown', summary: String(row.summary ?? row.description ?? (locale === 'en' ? 'No summary provided.' : 'Chưa có phần tóm tắt.')),
    objective: goals.map((goal) => typeof goal === 'string' ? goal : JSON.stringify(goal)).join(' · ') || (locale === 'en' ? 'Learning objective not provided.' : 'Chưa có mục tiêu học tập.'),
    scores: [null, null, null, null, null], reviewer: undefined,
  };
}

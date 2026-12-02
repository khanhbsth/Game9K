import type { Status } from './submission-mapping';

/** Mirrors the backend's reviewable submission states. */
export function isReviewable(status: Status): boolean {
  return status === 'In Review' || status === 'Changes Requested';
}

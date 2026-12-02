export type ReasonKind = 'review' | 'publication';

/** Uses the same trimmed length limits as the review and publication API. */
export function validReason(reason: string, kind: ReasonKind): boolean {
  const length = reason.trim().length;
  return length >= 10 && length <= (kind === 'review' ? 2000 : 1000);
}

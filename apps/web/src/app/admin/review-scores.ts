export type ReviewAction = 'accept' | 'changes' | 'reject';
export type ScoreProblem = 'incomplete' | 'below-threshold' | null;

/** No review decision may silently submit scores that were never selected. */
export function scoreProblem(scores: (number | null)[], action: ReviewAction): ScoreProblem {
  if (scores.length !== 5 || scores.some((score) => score === null || !Number.isInteger(score) || score < 1 || score > 5)) return 'incomplete';
  if (action === 'accept' && scores.some((score) => score !== null && score < 3)) return 'below-threshold';
  return null;
}

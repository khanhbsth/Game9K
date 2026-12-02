import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isReviewable } from '../src/app/admin/review-status.ts';

test('only in-review and changes-requested submissions are reviewable', () => {
  for (const status of ['In Review', 'Changes Requested']) assert.equal(isReviewable(status), true);
  for (const status of ['Approved', 'Rejected', 'Published', 'Unknown']) assert.equal(isReviewable(status), false);
});

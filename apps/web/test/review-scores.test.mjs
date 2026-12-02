import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreProblem } from '../src/app/admin/review-scores.ts';

test('all decisions require five explicit valid scores', () => {
  for (const action of ['accept', 'changes', 'reject']) {
    for (const scores of [[], [4, 4, 4, 4], [4, 4, 4, 4, null], [0, 4, 4, 4, 4], [6, 4, 4, 4, 4], [1.5, 4, 4, 4, 4], [NaN, 4, 4, 4, 4]]) {
      assert.equal(scoreProblem(scores, action), 'incomplete');
    }
    assert.equal(scoreProblem([3, 4, 5, 3, 4], action), null);
  }
});

test('only acceptance requires every score to be at least three', () => {
  assert.equal(scoreProblem([2, 4, 4, 4, 4], 'accept'), 'below-threshold');
  assert.equal(scoreProblem([2, 4, 4, 4, 4], 'changes'), null);
  assert.equal(scoreProblem([2, 4, 4, 4, 4], 'reject'), null);
});

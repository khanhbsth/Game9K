import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validReason } from '../src/app/admin/reason-validation.ts';

test('reason limits match the API after trimming', () => {
  for (const [kind, max] of [['review', 2000], ['publication', 1000]]) {
    assert.equal(validReason('', kind), false);
    assert.equal(validReason(' 123456789 ', kind), false);
    assert.equal(validReason(' 1234567890 ', kind), true);
    assert.equal(validReason('x'.repeat(max), kind), true);
    assert.equal(validReason('x'.repeat(max + 1), kind), false);
  }
});

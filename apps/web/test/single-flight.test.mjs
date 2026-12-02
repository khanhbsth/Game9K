import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSingleFlight } from '../src/app/admin/single-flight.ts';

test('overlapping mutations are ignored and the lock is released after success', async () => {
  const changes = [];
  const lock = createSingleFlight((busy) => changes.push(busy));
  let resolve;
  let calls = 0;
  const first = lock.run(() => { calls++; return new Promise((r) => { resolve = r; }); });
  assert.equal(lock.isBusy(), true);
  assert.equal(await lock.run(async () => { calls++; }), false);
  assert.equal(calls, 1);
  resolve();
  assert.equal(await first, true);
  assert.equal(lock.isBusy(), false);
  assert.deepEqual(changes, [true, false]);
  assert.equal(await lock.run(async () => { calls++; }), true);
  assert.equal(calls, 2);
});

test('a rejected mutation releases the lock for a retry', async () => {
  const changes = [];
  const lock = createSingleFlight((busy) => changes.push(busy));
  await assert.rejects(lock.run(async () => { throw new Error('network'); }), /network/);
  assert.equal(lock.isBusy(), false);
  assert.equal(await lock.run(async () => {}), true);
  assert.deepEqual(changes, [true, false, true, false]);
});

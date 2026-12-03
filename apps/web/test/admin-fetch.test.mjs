import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchAdmin } from '../src/lib/admin-fetch.ts';

test('transport errors get a stable message while responses and aborts are preserved', async () => {
  const response = new Response('server text', { status: 503 });
  assert.equal(await fetchAdmin('/test', {}, async () => response), response);
  await assert.rejects(fetchAdmin('/test', {}, async () => { throw new TypeError('Failed to fetch'); }), { message: 'Could not connect to the Admin API.' });
  const abort = new DOMException('Aborted', 'AbortError');
  await assert.rejects(fetchAdmin('/test', {}, async () => { throw abort; }), (error) => error === abort);
  const other = new Error('Server detail');
  await assert.rejects(fetchAdmin('/test', {}, async () => { throw other; }), (error) => error === other);
});

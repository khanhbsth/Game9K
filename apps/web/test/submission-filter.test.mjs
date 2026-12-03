import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterSubmissions } from '../src/app/admin/submission-filter.ts';

const items = [
  { id: '1', title: 'Trò chơi trí tuệ', studio: 'Studio Ánh Dương', status: 'In Review' },
  { id: '2', title: 'Puzzle', studio: 'Studio Test', status: 'Approved' },
  { id: '3', title: 'Another', studio: 'Test', status: 'Unknown' },
];

test('submission search handles case, whitespace and Unicode without changing content', () => {
  const result = filterSubmissions(items, 'all', '  TRÒ CHƠI '.normalize('NFD'));
  assert.deepEqual(result, [items[0]]);
  assert.equal(result[0].title, 'Trò chơi trí tuệ');
  assert.deepEqual(filterSubmissions(items, 'all', 'ÁNH DƯƠNG'), [items[0]]);
  assert.deepEqual(filterSubmissions(items, 'all', '  '), items);
});

test('status and search are combined and preserve cross-field matches', () => {
  assert.deepEqual(filterSubmissions(items, 'Approved', 'test'), [items[1]]);
  assert.deepEqual(filterSubmissions(items, 'Unknown', 'test'), [items[2]]);
  assert.deepEqual(filterSubmissions(items, 'In Review', 'test'), []);
  assert.deepEqual(filterSubmissions(items, 'all', 'puzzle studio'), [items[1]]);
});

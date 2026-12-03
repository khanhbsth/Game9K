import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCatalogPage } from '../src/app/games/catalog-page.ts';

test('catalog page parameters stay within API limits', () => {
  for (const value of [undefined, null, ['2'], '', '0', '-1', '2.5', '1e2', '1000001', '9'.repeat(400)]) assert.equal(parseCatalogPage(value), 1);
  assert.equal(parseCatalogPage('2'), 2);
  assert.equal(parseCatalogPage('0003'), 3);
  assert.equal(parseCatalogPage('1000000'), 1_000_000);
});

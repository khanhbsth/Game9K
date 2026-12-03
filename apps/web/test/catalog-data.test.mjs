import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCatalog } from '../src/app/games/catalog-data.ts';

const query = { q: 'tư duy', subject: 'Science', page: 2, sort: 'title_asc' };
const catalog = { items: [{ game_id: '1', title: 'Tên gốc', summary: 'Nội dung gốc', studio_name: 'Studio', version_no: '1' }], pagination: { page: 2, page_size: 20, total: 21, total_pages: 2 } };
const facets = { items: [{ subject: 'Science', game_count: 3 }] };

test('catalog and optional subject failures remain independent', async () => {
  const originalFetch = globalThis.fetch;
  let mode = 'ok';
  let urlSeen;
  globalThis.fetch = async (url) => {
    const subjectUrl = String(url).endsWith('/subjects');
    if (!subjectUrl) urlSeen = new URL(url);
    if (mode === 'catalog-error' && !subjectUrl) return new Response(null, { status: 503 });
    if (mode === 'catalog-invalid' && !subjectUrl) return Response.json({ items: [] });
    if (mode === 'game-invalid' && !subjectUrl) return Response.json({ ...catalog, items: [null] });
    if (mode === 'subject-error' && subjectUrl) return new Response(null, { status: 503 });
    if (mode === 'subject-disconnect' && subjectUrl) throw new Error('network');
    if (mode === 'subject-invalid' && subjectUrl) return Response.json({ items: [null] });
    return Response.json(subjectUrl ? facets : catalog);
  };
  try {
    assert.equal((await loadCatalog(undefined, query)).unavailable, true);
    let result = await loadCatalog('https://example.test/', query);
    assert.equal(result.unavailable, false);
    assert.equal(result.subjectsUnavailable, false);
    assert.deepEqual(result.data, catalog);
    assert.deepEqual(result.subjects, facets.items);
    assert.equal(urlSeen.searchParams.get('q'), query.q);
    assert.equal(urlSeen.searchParams.get('subject'), query.subject);
    assert.equal(urlSeen.searchParams.get('page'), '2');
    assert.equal(urlSeen.searchParams.get('sort'), query.sort);
    for (mode of ['subject-error', 'subject-disconnect', 'subject-invalid']) {
      result = await loadCatalog('https://example.test', query);
      assert.equal(result.unavailable, false, mode);
      assert.equal(result.subjectsUnavailable, true, mode);
      assert.deepEqual(result.data, catalog, mode);
      assert.deepEqual(result.subjects, [], mode);
    }
    for (mode of ['catalog-error', 'catalog-invalid', 'game-invalid']) {
      result = await loadCatalog('https://example.test', query);
      assert.equal(result.unavailable, true, mode);
      assert.equal(result.data, null, mode);
    }
  } finally { globalThis.fetch = originalFetch; }
});


test('rejects invalid pagination and IDs without masking independent facet failures', async () => {
  const originalFetch = globalThis.fetch;
  let catalogPayload = catalog;
  let facetPayload = facets;
  globalThis.fetch = async (url) => Response.json(String(url).endsWith('/subjects') ? facetPayload : catalogPayload);
  try {
    for (const pagination of [
      { ...catalog.pagination, page: 1 }, { ...catalog.pagination, page_size: 0 },
      { ...catalog.pagination, total: -1 }, { ...catalog.pagination, total: 1.5 },
      { ...catalog.pagination, total_pages: 3 }, { ...catalog.pagination, page_size: 51 },
    ]) {
      catalogPayload = { ...catalog, pagination };
      assert.equal((await loadCatalog('https://example.test', query)).unavailable, true);
    }
    for (const items of [[{ ...catalog.items[0], game_id: '' }], [catalog.items[0], catalog.items[0]]]) {
      catalogPayload = { ...catalog, items };
      assert.equal((await loadCatalog('https://example.test', query)).unavailable, true);
    }
    catalogPayload = catalog;
    for (facetPayload of [{ items: [{ subject: 'Science', game_count: -1 }] }, { items: [{ subject: ' ', game_count: 1 }] }, { items: [facets.items[0], facets.items[0]] }, null]) {
      const result = await loadCatalog('https://example.test', query);
      assert.equal(result.unavailable, false);
      assert.equal(result.subjectsUnavailable, true);
    }
  } finally { globalThis.fetch = originalFetch; }
});

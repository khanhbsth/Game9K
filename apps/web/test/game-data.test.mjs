import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from '../src/app/games/[gameId]/game-data.ts';

const id = '11111111-1111-4111-8111-111111111111';

test('game lookup distinguishes missing games from service failures', async () => {
  const originalFetch = globalThis.fetch;
  const originalBase = process.env.NEXT_PUBLIC_GAME9K_API_URL;
  try {
    delete process.env.NEXT_PUBLIC_GAME9K_API_URL;
    assert.equal((await loadGame('invalid')).status, 'not-found');
    assert.equal((await loadGame(id)).status, 'unavailable');
    process.env.NEXT_PUBLIC_GAME9K_API_URL = 'https://example.test/';
    globalThis.fetch = async () => new Response(null, { status: 404 });
    assert.equal((await loadGame(id)).status, 'not-found');
    globalThis.fetch = async () => new Response(null, { status: 503 });
    assert.equal((await loadGame(id)).status, 'unavailable');
    globalThis.fetch = async () => { throw new Error('network'); };
    assert.equal((await loadGame(id)).status, 'unavailable');
    const game = { game_id: id, title: 'API title', studio_name: 'Studio', version_no: '1', summary: null, description: null };
    globalThis.fetch = async () => Response.json({ game });
    const found = await loadGame(id);
    assert.equal(found.status, 'found');
    assert.deepEqual(found.game, game);
    for (const bad of [{}, null, { game: { title: 'API title' } }, { game: { ...game, game_id: '22222222-2222-4222-8222-222222222222' } }, { game: { ...game, description: { bad: true } } }]) {
      globalThis.fetch = async () => Response.json(bad);
      assert.equal((await loadGame(id)).status, 'unavailable');
    }
  } finally {
    globalThis.fetch = originalFetch;
    if (originalBase === undefined) delete process.env.NEXT_PUBLIC_GAME9K_API_URL;
    else process.env.NEXT_PUBLIC_GAME9K_API_URL = originalBase;
  }
});

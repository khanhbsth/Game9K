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
    globalThis.fetch = async () => Response.json({ game: { title: 'API title' } });
    const found = await loadGame(id);
    assert.equal(found.status, 'found');
    assert.equal(found.game.title, 'API title');
    globalThis.fetch = async () => Response.json({});
    assert.equal((await loadGame(id)).status, 'unavailable');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalBase === undefined) delete process.env.NEXT_PUBLIC_GAME9K_API_URL;
    else process.env.NEXT_PUBLIC_GAME9K_API_URL = originalBase;
  }
});

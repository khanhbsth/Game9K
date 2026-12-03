import { test } from 'node:test';
import assert from 'node:assert/strict';
import { games, getGame } from '../src/app/concepts/concept-data.ts';
import { conceptText } from '../src/app/concepts/concept-translations.ts';

test('all six illustrative concepts have unique paths, artwork and bilingual descriptions', () => {
  assert.equal(games.length, 6);
  assert.equal(new Set(games.map(game => game.slug)).size, 6);
  assert.equal(new Set(games.map(game => game.anatomy)).size, 6);
  for (const game of games) {
    assert.equal(getGame(game.slug), game);
    for (const text of [game.subtitle, game.category, game.format, game.age, game.learning, game.description, game.story, ...game.mechanics, ...game.values]) {
      assert.equal(conceptText(text, 'vi'), text);
      assert.notEqual(conceptText(text, 'en'), text, `Missing translation: ${text}`);
    }
  }
  assert.equal(getGame('unknown'), undefined);
});

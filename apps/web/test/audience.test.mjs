import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audienceText } from '../src/app/games/audience.ts';

test('absent audience displays a localized message', () => {
  for (const value of [null, undefined, '']) {
    assert.equal(audienceText(value, 'vi'), 'Chưa có thông tin về đối tượng phù hợp.');
    assert.equal(audienceText(value, 'en'), 'Audience information is not available.');
  }
});

test('audience content from the API is not translated', () => {
  for (const locale of ['vi', 'en']) {
    assert.equal(audienceText('Trẻ từ 9 tuổi', locale), 'Trẻ từ 9 tuổi');
    assert.equal(audienceText({ age_band: '9–12' }, locale), '{"age_band":"9–12"}');
  }
});

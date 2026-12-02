import { resolveApiCorsOrigins, resolveWebOrigin, resolveWebOrigins } from './cors-config.js';
describe('resolveWebOrigin', () => {
  it('defaults to localhost outside production', () => { expect(resolveWebOrigin('development', undefined)).toBe('http://localhost:3000'); });
  it('requires WEB_ORIGIN in production', () => { expect(() => resolveWebOrigin('production', undefined)).toThrow(/must be configured/); });
  it('accepts HTTPS and local HTTP origins', () => {
    expect(resolveWebOrigin('production', 'https://game9k.example')).toBe('https://game9k.example');
    expect(resolveWebOrigin('development', 'http://localhost:3000')).toBe('http://localhost:3000');
  });
  it('rejects remote HTTP, malformed URLs and non-origin components', () => {
    for (const value of ['http://game9k.example', 'not-a-url', 'https://game9k.example/path',
      'https://user:pass@game9k.example', 'https://game9k.example?x=1', 'https://game9k.example#fragment']) {
      expect(() => resolveWebOrigin('production', value)).toThrow();
    }
  });
});
describe('resolveWebOrigins', () => {
  it('parses and deduplicates multiple exact origins', () => {
    expect(resolveWebOrigins('production', 'https://game9k.example, https://preview.game9k.example,https://game9k.example'))
      .toEqual(['https://game9k.example', 'https://preview.game9k.example']);
  });
  it('rejects an empty item', () => { expect(() => resolveWebOrigins('production', 'https://game9k.example,')).toThrow(/empty origin/); });
});
describe('resolveApiCorsOrigins', () => {
  it('includes the shell and explicitly approved game origins only', () => {
    expect(resolveApiCorsOrigins('production', 'https://www.game9k.com', 'https://games.game9k.com'))
      .toEqual(['https://www.game9k.com', 'https://games.game9k.com']);
  });
  it('rejects wildcard and non-HTTPS game origins', () => {
    expect(() => resolveApiCorsOrigins('production', 'https://www.game9k.com', 'https://*.game9k.com')).toThrow();
    expect(() => resolveApiCorsOrigins('production', 'https://www.game9k.com', 'http://games.game9k.com')).toThrow();
  });
});

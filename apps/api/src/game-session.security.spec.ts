import {
  canonicalJson,
  generateOpaqueToken,
  hashSecret,
  parseExactHttpsOrigins,
  validateEventPacket,
  validateGameOrigin,
  validateLaunchTicket,
  validateApiBaseUrl,
} from './game-session.security.js';

const packet = {
  event_id: '2e73bca8-82b3-4f4d-9b29-b5c1f34b0f3a',
  event_type: 'learning_objective_completed',
  sequence: 1,
  occurred_at: '2026-12-02T12:00:00.000Z',
  payload: { score: 0.8, objective_key: 'fractions' },
};

describe('game session security helpers', () => {
  it('generates 256-bit opaque URL-safe tickets and hashes them', () => {
    const token = generateOpaqueToken();
    expect(validateLaunchTicket(token)).toBe(true);
    expect(hashSecret(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSecret(token)).not.toBe(token);
  });

  it('fails closed for absent or unsafe game origin allowlists', () => {
    expect(parseExactHttpsOrigins(undefined).size).toBe(0);
    for (const value of ['*', 'https://*.game9k.com', 'http://games.game9k.com', 'https://games.game9k.com/path']) {
      expect(() => parseExactHttpsOrigins(value)).toThrow();
    }
    expect(validateGameOrigin('https://games.game9k.com', new Set(['https://games.game9k.com'])))
      .toBe('https://games.game9k.com');
    expect(() => validateGameOrigin('https://evil.example', new Set(['https://games.game9k.com']))).toThrow();
  });

  it('accepts only an HTTPS API base URL without credentials or query', () => {
    expect(validateApiBaseUrl('https://game9k-api.vercel.app/v1')).toBe('https://game9k-api.vercel.app/v1');
    for (const value of ['http://game9k-api.example/v1', 'https://user:pass@game9k-api.example/v1', 'https://game9k-api.example/v1?x=1']) {
      expect(() => validateApiBaseUrl(value)).toThrow();
    }
  });

  it('canonicalizes object key order for event idempotency', () => {
    expect(canonicalJson({ b: 2, a: 1 })).toBe(canonicalJson({ a: 1, b: 2 }));
  });

  it('validates SDK event shapes and rejects unknown fields', () => {
    expect(validateEventPacket(packet).sequence).toBe(1);
    expect(() => validateEventPacket({ ...packet, unexpected: true })).toThrow(/unsupported fields/);
    expect(() => validateEventPacket({ ...packet, payload: { objective_key: 'x', score: 2 } })).toThrow(/score/);
    expect(() => validateEventPacket({ ...packet, event_type: 'game_started', payload: { score: 0.5 } })).toThrow(/empty/);
    expect(() => validateEventPacket({ ...packet, sequence: 0 })).toThrow(/positive/);
  });
});

import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns the expected service health payload', () => {
    expect(new HealthController().check()).toEqual({ status: 'ok', service: 'game9k-api' });
  });
});

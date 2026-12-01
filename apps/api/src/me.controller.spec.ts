import { UnauthorizedException } from '@nestjs/common';
import { MeController } from './me.controller';

describe('MeController', () => {
  const controller = new MeController();

  it('returns a minimal profile from verified claims', () => {
    const request = { auth: { sub: 'oidc-user-123', email: 'learner@example.test', name: 'Learner' } } as any;
    expect(controller.getCurrentUser(request)).toEqual({
      identity_subject: 'oidc-user-123',
      email: 'learner@example.test',
      display_name: 'Learner',
    });
  });

  it('does not expose missing authentication context', () => {
    expect(() => controller.getCurrentUser({ auth: undefined } as any)).toThrow(UnauthorizedException);
  });

  it('allows optional email and name claims to be absent', () => {
    const request = { auth: { sub: 'oidc-user-456' } } as any;
    expect(controller.getCurrentUser(request)).toEqual({
      identity_subject: 'oidc-user-456',
      email: null,
      display_name: null,
    });
  });
});

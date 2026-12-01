import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesAuthorizationService } from './roles-authorization.service';
import { RolesGuard } from './roles.guard';
import type { RoleRequirement } from './roles.decorator';

describe('RolesGuard', () => {
  const reflector = { getAllAndOverride: jest.fn() } as unknown as Reflector;
  const authorization = { hasAnyRole: jest.fn() } as unknown as RolesAuthorizationService;
  const guard = new RolesGuard(reflector, authorization);
  const request: { auth?: { sub: string }; params: Record<string, string> } = {
    auth: { sub: 'oidc|learner-1' },
    params: { scopeId: '00000000-0000-0000-0000-000000000001' },
  };
  const context = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  beforeEach(() => {
    jest.clearAllMocks();
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(undefined);
    (authorization.hasAnyRole as jest.Mock).mockResolvedValue(true);
    request.auth = { sub: 'oidc|learner-1' };
    request.params = { scopeId: '00000000-0000-0000-0000-000000000001' };
  });

  it('allows routes without role metadata', async () => {
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(authorization.hasAnyRole).not.toHaveBeenCalled();
  });

  it('checks global role membership using the verified OIDC subject', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue({ roles: ['admin', 'moderator'] } satisfies RoleRequirement);
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(authorization.hasAnyRole).toHaveBeenCalledWith('oidc|learner-1', ['admin', 'moderator'], undefined);
  });

  it('passes the route scope for scoped role checks', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue({
      roles: ['studio_editor'], scopeType: 'studio', scopeParam: 'scopeId',
    } satisfies RoleRequirement);
    await guard.canActivate(context);
    expect(authorization.hasAnyRole).toHaveBeenCalledWith(
      'oidc|learner-1', ['studio_editor'],
      { type: 'studio', id: '00000000-0000-0000-0000-000000000001' },
    );
  });

  it('rejects protected routes without an authenticated subject', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue({ roles: ['admin'] });
    request.auth = undefined;
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('fails closed when a scoped route has no scope identifier', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue({ roles: ['studio_editor'], scopeType: 'studio' });
    request.params = {};
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

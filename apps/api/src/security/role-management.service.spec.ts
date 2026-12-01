import { ForbiddenException } from '@nestjs/common';
import { RoleManagementService } from './role-management.service';

describe('RoleManagementService security boundaries', () => {
  const service = new RoleManagementService();
  const internals = service as unknown as {
    isUuid(value: string): boolean;
    validateScope(scopeType: string, scopeId: string | null): void;
    requirePlatformAdminForSensitiveRole(actor: { is_platform_admin: boolean }, roleKey: string): void;
  };

  it('accepts RFC 4122 UUIDs and rejects malformed scope identifiers', () => {
    expect(internals.isUuid('00000000-0000-4000-8000-000000000001')).toBe(true);
    expect(internals.isUuid('not-a-uuid')).toBe(false);
    expect(internals.isUuid('00000000-0000-0000-0000-000000000001')).toBe(false);
  });

  it('does not let security admins grant or revoke platform_admin', () => {
    expect(() => internals.requirePlatformAdminForSensitiveRole(
      { is_platform_admin: false }, 'platform_admin',
    )).toThrow(ForbiddenException);
  });

  it('allows security admins to manage non-platform roles', () => {
    expect(() => internals.requirePlatformAdminForSensitiveRole(
      { is_platform_admin: false }, 'moderator',
    )).not.toThrow();
  });

  it('accepts only supported scope types and enforces global/scoped UUID shape', () => {
    expect(() => internals.validateScope('global', null)).not.toThrow();
    expect(() => internals.validateScope('studio', '00000000-0000-4000-8000-000000000001')).not.toThrow();
    expect(() => internals.validateScope('project', '00000000-0000-4000-8000-000000000001')).not.toThrow();
    expect(() => internals.validateScope('organization', '00000000-0000-4000-8000-000000000001')).toThrow(ForbiddenException);
    expect(() => internals.validateScope('global', '00000000-0000-4000-8000-000000000001')).toThrow(ForbiddenException);
    expect(() => internals.validateScope('studio', null)).toThrow(ForbiddenException);
    expect(() => internals.validateScope('project', 'not-a-uuid')).toThrow(ForbiddenException);
  });

  it('allows platform admins to manage platform_admin', () => {
    expect(() => internals.requirePlatformAdminForSensitiveRole(
      { is_platform_admin: true }, 'platform_admin',
    )).not.toThrow();
  });
});

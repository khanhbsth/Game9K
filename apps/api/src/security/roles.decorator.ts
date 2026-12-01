import { SetMetadata } from '@nestjs/common';

export const ROLE_REQUIREMENT_KEY = 'game9k:role-requirement';

export type RoleScopeType = 'studio' | 'project';

export interface RoleRequirement {
  roles: string[];
  scopeType?: RoleScopeType;
  scopeParam?: string;
}

/** Require one of the listed global roles. */
export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLE_REQUIREMENT_KEY, { roles } satisfies RoleRequirement);

/** Require one of the listed roles within a route resource scope (UUID route param). */
export const RequireScopedRoles = (scopeType: RoleScopeType, ...roles: string[]) =>
  SetMetadata(ROLE_REQUIREMENT_KEY, { roles, scopeType, scopeParam: 'scopeId' } satisfies RoleRequirement);

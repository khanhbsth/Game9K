import { SetMetadata } from '@nestjs/common';

export const ROLE_REQUIREMENT_KEY = 'game9k:role-requirement';

export interface RoleRequirement {
  roles: string[];
  scopeType?: string;
  scopeParam?: string;
}

/** Require one of the listed global roles. */
export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLE_REQUIREMENT_KEY, { roles } satisfies RoleRequirement);

/** Require one of the listed roles within a route resource scope (UUID route param). */
export const RequireScopedRoles = (scopeType: string, ...roles: string[]) =>
  SetMetadata(ROLE_REQUIREMENT_KEY, { roles, scopeType, scopeParam: 'scopeId' } satisfies RoleRequirement);

import { Injectable, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class RolesAuthorizationService implements OnModuleDestroy {
  private pool?: Pool;

  private getPool(): Pool {
    if (!process.env.DATABASE_URL) {
      throw new ServiceUnavailableException('Authorization database is not configured.');
    }
    this.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    return this.pool;
  }

  async hasAnyRole(
    identitySubject: string,
    roles: string[],
    scope?: { type: string; id: string },
  ): Promise<boolean> {
    if (!identitySubject || roles.length === 0) return false;
    try {
      const result = await this.getPool().query(
        `SELECT 1
           FROM users u
           JOIN user_roles ur ON ur.user_id = u.user_id
           JOIN roles r ON r.role_id = ur.role_id
          WHERE u.identity_subject = $1
            AND u.status = 'active'
            AND r.role_key = ANY($2::text[])
            AND (ur.expires_at IS NULL OR ur.expires_at > now())
            AND (
              (ur.scope_type = 'global' AND ur.scope_id IS NULL)
              OR (
                $3::text IS NOT NULL
                AND ur.scope_type = $3
                AND ur.scope_id = $4::uuid
              )
            )
          LIMIT 1`,
        [identitySubject, roles, scope?.type ?? null, scope?.id ?? null],
      );
      return result.rowCount > 0;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException('Authorization lookup unavailable.');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
  }
}

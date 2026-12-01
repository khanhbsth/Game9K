import { ForbiddenException, Injectable, NotFoundException, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { Pool, type PoolClient } from 'pg';

export interface RoleGrantInput {
  actorSubject: string;
  targetSubject: string;
  roleKey: string;
  scopeType?: string;
  scopeId?: string;
  expiresAt?: Date;
}

@Injectable()
export class RoleManagementService implements OnModuleDestroy {
  private pool?: Pool;
  private getPool(): Pool {
    if (!process.env.DATABASE_URL) throw new ServiceUnavailableException('Authorization database is not configured.');
    this.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    return this.pool;
  }

  async grant(input: RoleGrantInput): Promise<{ user_role_id: string }> {
    const scopeType = input.scopeType ?? 'global';
    const scopeId = input.scopeId ?? null;
    if (!input.actorSubject || !input.targetSubject || !input.roleKey) throw new ForbiddenException('Invalid role grant request.');
    if ((scopeType === 'global') !== (scopeId === null)) throw new ForbiddenException('Global roles cannot have a scope; scoped roles require a scope UUID.');
    const client = await this.getPool().connect();
    try {
      await client.query('BEGIN');
      const actor = await this.requirePrivilegedActor(client, input.actorSubject);
      const target = await this.requireActiveUser(client, input.targetSubject);
      const role = await client.query('SELECT role_id FROM roles WHERE role_key = $1', [input.roleKey]);
      if (!role.rows[0]) throw new NotFoundException('Role does not exist.');
      const inserted = await client.query(
        `INSERT INTO user_roles (user_id, role_id, scope_type, scope_id, granted_by, expires_at)
         VALUES ($1, $2, $3, $4::uuid, $5, $6)
         ON CONFLICT DO NOTHING
         RETURNING user_role_id`,
        [target.user_id, role.rows[0].role_id, scopeType, scopeId, actor.user_id, input.expiresAt ?? null],
      );
      if (inserted.rows[0]) {
        await client.query(
          `INSERT INTO audit_events (actor_user_id, action, object_type, object_id, before_state, after_state, reason_code)
           VALUES ($1, 'role.grant', 'user_role', $2, NULL, $3::jsonb, 'access_admin')`,
          [actor.user_id, inserted.rows[0].user_role_id, JSON.stringify({
            target_user_id: target.user_id, role_key: input.roleKey, scope_type: scopeType, scope_id: scopeId,
            expires_at: input.expiresAt?.toISOString() ?? null,
          })],
        );
      }
      await client.query('COMMIT');
      return { user_role_id: inserted.rows[0]?.user_role_id ?? 'already_granted' };
    } catch (error) {
      await client.query('ROLLBACK');
      if (error instanceof ForbiddenException || error instanceof NotFoundException) throw error;
      throw new ServiceUnavailableException('Could not grant role.');
    } finally {
      client.release();
    }
  }

  async revoke(actorSubject: string, userRoleId: string): Promise<void> {
    const client = await this.getPool().connect();
    try {
      await client.query('BEGIN');
      const actor = await this.requirePrivilegedActor(client, actorSubject);
      const found = await client.query(
        `SELECT ur.user_role_id, ur.user_id, ur.scope_type, ur.scope_id, r.role_key
           FROM user_roles ur JOIN roles r ON r.role_id = ur.role_id
          WHERE ur.user_role_id = $1::uuid FOR UPDATE`,
        [userRoleId],
      );
      if (!found.rows[0]) throw new NotFoundException('Role grant does not exist.');
      await client.query('DELETE FROM user_roles WHERE user_role_id = $1::uuid', [userRoleId]);
      await client.query(
        `INSERT INTO audit_events (actor_user_id, action, object_type, object_id, before_state, after_state, reason_code)
         VALUES ($1, 'role.revoke', 'user_role', $2, $3::jsonb, NULL, 'access_admin')`,
        [actor.user_id, userRoleId, JSON.stringify(found.rows[0])],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      if (error instanceof ForbiddenException || error instanceof NotFoundException) throw error;
      throw new ServiceUnavailableException('Could not revoke role.');
    } finally {
      client.release();
    }
  }

  private async requirePrivilegedActor(client: PoolClient, subject: string): Promise<{ user_id: string }> {
    const result = await client.query(
      `SELECT u.user_id FROM users u
        WHERE u.identity_subject = $1 AND u.status = 'active'
          AND EXISTS (
            SELECT 1 FROM user_roles ur JOIN roles r ON r.role_id = ur.role_id
             WHERE ur.user_id = u.user_id AND ur.scope_type = 'global' AND ur.scope_id IS NULL
               AND r.role_key IN ('platform_admin', 'security_admin')
               AND (ur.expires_at IS NULL OR ur.expires_at > now())
          ) FOR UPDATE`,
      [subject],
    );
    if (!result.rows[0]) throw new ForbiddenException('Global access administrator role required.');
    return result.rows[0];
  }

  private async requireActiveUser(client: PoolClient, subject: string): Promise<{ user_id: string }> {
    const result = await client.query(
      "SELECT user_id FROM users WHERE identity_subject = $1 AND status = 'active' FOR UPDATE",
      [subject],
    );
    if (!result.rows[0]) throw new NotFoundException('Active target user does not exist.');
    return result.rows[0];
  }

  async onModuleDestroy(): Promise<void> { await this.pool?.end(); }
}

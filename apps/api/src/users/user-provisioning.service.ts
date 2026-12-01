import { Injectable, Logger, OnModuleDestroy, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { closeDatabasePool, getDatabasePool } from '../database.pool.js';

export interface ProvisionedUser {
  user_id: string;
  identity_subject: string;
  display_name: string;
  status: 'pending' | 'active' | 'suspended' | 'closed';
  email_hash: string | null;
}

@Injectable()
export class UserProvisioningService implements OnModuleDestroy {
  private readonly logger = new Logger(UserProvisioningService.name);

  private getPool() {
    return getDatabasePool('User database is not configured.');
  }

  async provisionOrSync(subject: string, email?: string, name?: string): Promise<ProvisionedUser> {
    if (!subject) throw new UnauthorizedException('Verified identity subject required.');
    const displayName = (name?.trim() || email?.trim() || 'Learner').slice(0, 200);
    // Hash email for minimization; don't persist raw email in this table.
    const emailHash = email?.trim().toLowerCase() || null;
    try {
      const result = await this.getPool().query<ProvisionedUser>(
        `INSERT INTO users (identity_subject, email_hash, display_name)
         VALUES ($1, CASE WHEN $2 IS NULL THEN NULL ELSE encode(digest($2, 'sha256'), 'hex') END, $3)
         ON CONFLICT (identity_subject) DO UPDATE SET
           display_name = CASE WHEN users.status = 'active' THEN EXCLUDED.display_name ELSE users.display_name END,
           email_hash = CASE WHEN users.status = 'active' AND $2 IS NOT NULL THEN EXCLUDED.email_hash ELSE users.email_hash END,
           updated_at = CASE WHEN users.status = 'active' THEN now() ELSE users.updated_at END
         RETURNING user_id, identity_subject, display_name, status, email_hash`,
        [subject, emailHash, displayName],
      );
      const user = result.rows[0];
      if (!user) throw new ServiceUnavailableException('Provisioning returned no user.');
      if (user.status !== 'active') throw new UnauthorizedException('Account is not active.');
      return user;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof ServiceUnavailableException) {
        if (error instanceof ServiceUnavailableException && error.message === 'User provisioning unavailable.') {
          this.logDatabaseFailure(error);
        }
        throw error;
      }
      this.logDatabaseFailure(error);
      throw new ServiceUnavailableException('User provisioning unavailable.');
    }
  }

  private logDatabaseFailure(error: unknown): void {
    // Log only allowlisted PostgreSQL/network diagnostics. Never log SQL, parameters,
    // connection strings, JWTs, email addresses, or raw error messages.
    const value = (error && typeof error === 'object' ? error : {}) as Record<string, unknown>;
    const diagnostic: Record<string, string | number> = {};
    for (const key of ['code', 'name', 'errno', 'syscall', 'severity', 'constraint', 'table', 'schema', 'routine']) {
      const field = value[key];
      if (typeof field === 'string' || (typeof field === 'number' && Number.isFinite(field))) {
        diagnostic[key] = field;
      }
    }
    this.logger.error(`User provisioning database operation failed: ${JSON.stringify(diagnostic)}`);
  }

  async onModuleDestroy(): Promise<void> {
    await closeDatabasePool();
  }
}

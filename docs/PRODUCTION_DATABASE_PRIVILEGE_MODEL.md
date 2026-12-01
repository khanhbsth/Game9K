# Production Database Privilege Model

## Status and scope

**Status:** design proposal for review; not an executable migration or production runbook.

This document defines a least-privilege target for PostgreSQL deployments. It does not create roles, grant privileges, rotate credentials, change connection strings, or alter application behavior. Those actions require confirmation of the deployment platform, database ownership model, backup/restore process, and operational access procedures.

## Current repository state

- The API services `RoleManagementService`, `RolesAuthorizationService`, and `UserProvisioningService` each create a PostgreSQL `Pool` from the same `DATABASE_URL` environment variable.
- The API role-management flow writes a role change and corresponding `audit_events` row in the same transaction.
- Migrations 002 and 004 reject row-level UPDATE/DELETE and statement-level TRUNCATE on `xp_ledger` and `audit_events`.
- Those triggers are defense in depth. A table owner or sufficiently privileged database principal can alter/drop triggers or otherwise bypass them.
- `docker-compose.yml` is a local-development setup with a local-only password. It is not a production privilege template.
- The repository does not currently define production database roles, grants, RLS policies, or a separate audit-writer process.

## Security objectives

1. The API runtime must not own application tables, schemas, or migration objects.
2. The API runtime must not be a superuser, have `BYPASSRLS`, create roles/databases, or have schema/DDL privileges.
3. Runtime permissions should be explicit and limited to the tables and operations required by the API.
4. Append-only protections must be backed by ownership separation and privilege restrictions, not triggers alone.
5. Migration credentials must not be available to the running API process.
6. Audit records for privileged operations must remain transactionally consistent with the protected change, or the chosen alternative must document its delivery and failure guarantees.
7. Credentials, grants, backups, and restore procedures must be testable and auditable.

## Proposed principals

| Principal | Login | Purpose | Required boundary |
|---|---|---|---|
| `game9k_migration_owner` | NOLOGIN | Owns application schema, tables, sequences, functions, and migrations | Credentials used only by a controlled migration job through a separately managed migration identity; never exposed to API runtime |
| `game9k_api_runtime` | LOGIN | API connection identity | No ownership, no superuser/`BYPASSRLS`, no DDL, no TRUNCATE, no role/database administration |
| `game9k_audit_writer` | Depends on selected design | Narrow audit insertion capability | Must not be mistaken for an independent security boundary if the API runtime can assume the role or holds the same credential |

The role names are proposals, not existing database objects.

### Important audit-writer design decision

The current API writes an audit row using the same database connection and transaction as the role grant/revoke. This provides atomicity: either both the authorization change and audit row commit, or neither does.

A separate audit-writer login/process would improve credential separation, but a separate connection cannot participate in the same PostgreSQL transaction. It introduces a dual-write/outbox or asynchronous-delivery design and its own failure/reconciliation requirements.

Therefore, do **not** simply grant a second role to the existing API login and call it independent isolation. Before implementation, choose and review one of these approaches:

- **Transactional database-enforced audit:** keep the audit write in the protected transaction and use narrowly scoped database functions/triggers with a carefully validated actor context. Review function ownership, fixed `search_path`, actor spoofing, and execution privileges.
- **Transactional outbox:** write an immutable audit-outbox record in the same transaction as the privileged change; a separate writer publishes it to the audit store. Define retries, deduplication, monitoring, retention, and reconciliation.
- **Separate audit service:** move privileged mutations behind a service that owns the transaction and audit write, with a reviewed service-to-service trust boundary.

Until a choice is approved, retain the existing same-transaction behavior and do not split audit writes into a best-effort second connection.

## Permission design principles

The final grants must be generated from an inventory of actual queries and migrations. Avoid broad grants such as `GRANT ALL ON ALL TABLES` as a permanent runtime policy.

- Schema: runtime gets `USAGE` only on schemas it needs; no `CREATE`.
- Tables: grant only required `SELECT`, `INSERT`, `UPDATE`, and/or `DELETE` operations per table and service. Do not grant `TRUNCATE`, `REFERENCES`, or `TRIGGER` to runtime.
- Sequences: grant only the sequence privileges actually required by runtime inserts; current UUID defaults use `gen_random_uuid()`, but inventory any future sequences.
- Functions: grant `EXECUTE` only on required functions. For any `SECURITY DEFINER` function, use a fixed safe `search_path`, schema-qualified object references, a non-login owner, and narrow execution grants.
- Ownership: migration owner remains owner; runtime and application service roles must not own protected tables or trigger functions.
- Role membership: runtime must not be a member of a role that can assume owner, migration, superuser, or bypass privileges.
- Defaults: set default privileges for objects created by the migration owner so new tables/functions do not accidentally become runtime-accessible. Review grants after every migration.
- Network and secrets: restrict database ingress to approved application/migration workloads; store credentials in the deployment secret manager, rotate them, and never commit them to the repository.

## Supabase deployment guidance

**Provider confirmed:** Supabase. The exact project topology and connection mode are still unknown, so this section is guidance only; it intentionally contains no executable role/grant SQL.

### Separate the two Supabase authorization planes

Supabase has both PostgreSQL login roles and roles used by its Data API/JWT authorization model. Do not conflate them.

- The NestJS API in this repository connects with `pg.Pool` using `DATABASE_URL`; that is a PostgreSQL connection and should use a dedicated, least-privilege database login where the chosen Supabase setup supports it.
- Supabase Data API roles such as `anon`, `authenticated`, and `service_role` belong to the API/JWT authorization plane. In particular, the `service_role` key is highly privileged and bypasses RLS. Never put it in browser code, game builds, public environment variables, or client-side bundles.
- Do not modify or repurpose Supabase-managed roles such as `postgres`, `authenticator`, `anon`, `authenticated`, `service_role`, or platform administration roles as a shortcut for the GAME9K runtime identity.
- If the web app or game clients access Supabase Data API directly, define RLS policies for those exposed tables and test them with real user JWTs. If all application data access is mediated by the NestJS API, do not add `auth.uid()` policies blindly: a plain `pg` connection does not automatically carry the end-user Supabase JWT context. The API must establish and validate an explicit trusted identity context before any such policy can work safely.

### Connection mode and credentials

- Record whether the API uses Supabase direct connection, session pooler, or transaction pooler, and whether the API runs as a persistent service or serverless workload.
- For a persistent NestJS process using a long-lived `pg.Pool`, choose the Supabase connection mode intended for persistent server connections and confirm network/IPv6 requirements. Use the transaction pooler only after checking its compatibility constraints and the application's session behavior.
- Keep migration credentials separate from runtime credentials. Run migrations from a controlled deployment job, not during API startup.
- Store the database connection string only in server-side secret configuration. Never use a Supabase publishable/anon key as a PostgreSQL password, and never expose a database password or secret/service-role key to the browser.
- Confirm TLS requirements, allowed network sources, pool size/connection limits, password rotation procedure, and backup/restore access before rollout.

### Supabase staging verification

Before enabling a restricted runtime login:

1. Capture the Supabase project region, database host, schema, connection mode, current database owner, role memberships, grants, and RLS status.
2. Create and test any custom runtime/migration identities in a staging Supabase project first; preserve platform-managed roles.
3. Verify the runtime identity can perform only the SQL operations used by the API services and cannot alter schema objects, manage roles, or truncate append-only tables.
4. If Data API access is enabled for any GAME9K table, test RLS for anonymous, authenticated, and service-role requests separately. Confirm that no service-role secret reaches a client.
5. Exercise migrations, API pool startup, user provisioning, RBAC grant/revoke plus audit insertion, backup/restore, and credential rotation before a production canary.

## Append-only table controls

For `audit_events` and `xp_ledger`:

- Keep migrations 002 and 004 protections.
- Ensure runtime has no ownership, `TRUNCATE`, `ALTER`, `DROP`, trigger-management, or schema-creation capability.
- Ensure no application login has superuser or `BYPASSRLS`.
- Define an explicit correction process using compensating/new records; do not use UPDATE/DELETE as an operational shortcut.
- Test attempted UPDATE, DELETE, and TRUNCATE using the actual runtime credential, not an owner/admin credential.

Triggers cannot protect against a sufficiently privileged owner or superuser. Database administrators remain part of the trusted computing base; administrative access must be separately controlled, logged, and reviewed.

## Rollout plan

1. **Inventory (read-only):** identify hosting provider, database name/cluster, current owner, all login roles, memberships, grants, default privileges, connection sources, backup/restore identities, and actual API SQL operations.
2. **Choose audit architecture:** decide transactional database-enforced audit, outbox, or separate audit service. Record atomicity and failure guarantees.
3. **Build a staging replica:** restore a recent sanitized backup or construct representative data; never experiment first on production.
4. **Create roles and grants in staging:** use reviewed, environment-specific SQL. Do not copy local Docker credentials into production.
5. **Run the full application suite:** typecheck, unit/integration tests, migrations, API smoke tests, and workflows that exercise user provisioning, RBAC grant/revoke, and audit insertion.
6. **Run negative privilege tests:** as the runtime login, verify it cannot create/alter/drop schema objects, truncate protected tables, update/delete append-only rows, assume privileged roles, or access unrelated tables.
7. **Verify operations:** test connection pool startup, secret rotation, migration execution, backup, point-in-time recovery, and emergency access with separate identities.
8. **Canary rollout:** deploy the new runtime credential to a non-production environment, then a controlled production canary with monitoring and rollback credentials prepared.
9. **Post-deploy verification:** inspect effective privileges and role memberships from the runtime identity; confirm audit continuity and alerting.

## Acceptance checklist

- [ ] Production provider and database topology are documented.
- [ ] Current role/ownership/grant inventory is captured and reviewed.
- [ ] Migration ownership is separate from API runtime credentials.
- [ ] API runtime is not superuser, table owner, schema owner, or `BYPASSRLS`.
- [ ] API runtime cannot create roles/databases or perform DDL.
- [ ] API runtime cannot TRUNCATE `audit_events` or `xp_ledger`.
- [ ] API runtime cannot UPDATE/DELETE rows in either append-only table.
- [ ] Runtime grants are table/operation-specific and reviewed against actual SQL.
- [ ] Default privileges prevent newly migrated objects from becoming broadly runtime-accessible.
- [ ] Audit architecture preserves the approved consistency and failure guarantees.
- [ ] Migration and runtime credentials are stored and rotated separately.
- [ ] Staging backup/restore and rollback have been tested.
- [ ] Negative privilege tests pass using the exact runtime credential.
- [ ] Production rollout and emergency-access procedures are approved and logged.

## Decisions required before implementation

1. Which Supabase connection mode is used by the NestJS API: direct connection, session pooler, or transaction pooler?
2. Does the API run as a persistent service or a serverless workload, and is it the only database client or do web/game clients use Supabase Data API directly?
3. Which audit architecture is approved, given the current same-transaction requirement?
4. Who owns migration execution, secret rotation, backup/restore, and emergency database access?
5. Is row-level security required for any tenant/user-scoped tables, or is access exclusively mediated by the API?

No production SQL is included intentionally: Supabase project roles, schema ownership, connection mode, and access paths must be confirmed and reviewed before generating grants or applying changes.

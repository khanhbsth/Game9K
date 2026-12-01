# Supabase Connection Profile for GAME9K Serverless API

## Decision

**Selected database connection mode: Supabase shared pooler (Supavisor), transaction mode, port 6543.**

This decision is based on the confirmed deployment constraints:
- GAME9K NestJS API runs in a serverless / edge-oriented deployment.
- The runtime network is IPv4-only.
- Supabase project: `Game9K` (`nvgyfwvtkmcmmxtxfweh`), region `ap-southeast-1`.

The shared transaction pooler is IPv4 reachable on all Supabase plans and is intended for serverless functions that open many short-lived connections. Use the exact host and username copied from the Supabase Dashboard **Connect → Transaction pooler** panel. Do not derive the pooler hostname from the project region.

Expected connection-string shape (illustrative only; never paste a real password into source control):

```text
postgresql://<postgres-role>.<project-ref>:<encoded-password>@<pooler-host>:6543/postgres?sslmode=require
```

For the initial privileged migration workflow, use a separate controlled migration connection. Do not run migrations through the application runtime identity or during API startup.

## Important runtime compatibility gate

“Serverless” and “Edge” are not interchangeable runtime capabilities.

The current API is a NestJS Express application and uses the Node.js `pg` driver, which opens PostgreSQL TCP sockets. Transaction pooler is the correct Supabase connection mode **only if the selected serverless platform/runtime supports Node.js TCP sockets and the `pg` driver**.

Some Edge runtimes expose only Web APIs or restrict arbitrary TCP connections. In such a runtime, the current NestJS + `pg` architecture cannot be assumed to work merely by changing `DATABASE_URL`. Before deployment, record the exact provider and runtime:
- Node.js serverless functions with TCP support: use the transaction pooler connection described here.
- A restricted V8/Edge runtime without TCP support: do not attempt to use `pg` directly. Either deploy the NestJS API on that provider's Node.js serverless runtime, or redesign the database boundary around an HTTPS Data API / supported edge database driver. The latter requires an explicit RLS and authorization design; do not expose privileged database credentials or enable broad Data API access as a workaround.

## Node.js `pg` runtime requirements

When the provider confirms Node.js TCP support:

- Reuse a single module-scoped/shared `pg.Pool` per warm function instance; do not create a pool per request.
- Start with `max: 1` per warm instance. Increase only after measuring queueing and connection headroom.
- Keep TLS mandatory (`sslmode=require`, or equivalent driver SSL configuration).
- Set bounded connection and idle timeouts appropriate to the provider's invocation limits.
- Account for horizontal scale: total potential client connections are approximately warm instances multiplied by the per-instance pool maximum.
- Do not rely on session state surviving between transactions. Avoid session-level `SET`, temporary tables across transactions, session advisory locks, `LISTEN/NOTIFY`, and cursors that outlive a transaction.
- Do not use named prepared statements with the shared transaction pooler. Review every query configuration passed to `pg` and ensure no `name` is set. Re-test transaction workflows using the actual pooler endpoint.
- Do not use Postgres.js with its default query pipelining for this connection path; use a driver/configuration whose transaction-pooler behavior is verified.

## Credential and access boundaries

- Use a dedicated PostgreSQL login for the API runtime, not the `postgres` owner credential, once the least-privilege role migration is approved and tested.
- With the shared pooler, a custom PostgreSQL role uses the pooler username format `<role>.<project-ref>`; copy the exact connection details from the dashboard.
- Keep the migration identity separate from the API runtime identity.
- Store `DATABASE_URL` in the deployment platform's server-side secret manager only.
- Never expose database credentials, Supabase `service_role` keys, or secret keys to the browser, game SDK, or public environment variables.
- Keep GAME9K application tables in a private, non-exposed schema (proposed: `game9k`) and grant only the reviewed operations to the runtime role.
- The API remains the authorization boundary. Do not add `auth.uid()` RLS policies on the assumption that a plain `pg` connection automatically forwards the caller's JWT.

## Current Supabase project state (checked 2026-12-01)

- Project status: `ACTIVE_HEALTHY`.
- Region: `ap-southeast-1` (Singapore).
- PostgreSQL: 17.12.
- No GAME9K application migrations are registered in Supabase.
- No GAME9K application tables have been deployed.
- No schema, roles, grants, secrets, or production connection settings were changed by this decision.

The project is intentionally left without application schema changes until the exact serverless provider/runtime and the migration credential workflow are confirmed.

## Deployment checklist

- [ ] Confirm the exact provider and whether the NestJS runtime supports Node.js TCP sockets.
- [ ] Copy the Transaction pooler URI from the Game9K project's Connect panel; do not invent the pooler hostname.
- [ ] Create a dedicated runtime PostgreSQL login and grant only reviewed application permissions.
- [ ] Create a separate migration identity and restrict its use to a controlled deployment job.
- [ ] Configure the server-side `DATABASE_URL` secret with TLS required.
- [ ] Use one shared `pg.Pool` per warm instance, initially `max: 1`.
- [ ] Verify no named prepared statements or unsupported session-state assumptions remain.
- [ ] Apply the private-schema migrations only after reviewing the complete migration and privilege plan.
- [ ] Smoke-test provisioning, RBAC grant/revoke plus same-transaction audit insertion, and append-only protections through the actual transaction pooler.
- [ ] Run negative privilege tests with the actual runtime credential.
- [ ] Verify connection counts under expected serverless concurrency before production rollout.

## References

- Supabase: [Connect to your database](https://supabase.com/docs/guides/database/connecting-to-postgres)
- Supabase: [Serverless drivers](https://supabase.com/docs/guides/database/connecting-to-postgres/serverless-drivers)
- Supabase: [Connection pooling and limits](https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits)

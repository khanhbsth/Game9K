# Supabase Connection Profile for GAME9K on Vercel

## Decision

**Selected database connection mode: Supabase shared pooler (Supavisor), transaction mode, port 6543.**

Confirmed deployment constraints:
- GAME9K NestJS API will be deployed to Vercel.
- The runtime network is IPv4-only.
- Supabase project: `Game9K` (`nvgyfwvtkmcmmxtxfweh`), region `ap-southeast-1`.

**Run the NestJS API as a Vercel Node.js Function, not a Vercel Edge Function.** The existing API uses NestJS Express and the Node.js `pg` driver, which requires Node.js networking APIs and PostgreSQL TCP sockets. Vercel's Edge Runtime does not provide the full Node.js API surface required by this driver.

The shared transaction pooler is IPv4 reachable and intended for serverless functions with transient connections. Use the exact host and username copied from the Supabase Dashboard **Connect → Transaction pooler** panel. Do not derive the pooler hostname from the project region.

Expected connection-string shape (illustrative only; never paste a real password into source control):

```text
postgresql://<postgres-role>.<project-ref>:<encoded-password>@<pooler-host>:6543/postgres?sslmode=require
```

Use the migration connection separately in a controlled deployment job. Do not run migrations through the application runtime identity or during API startup.

## Vercel deployment compatibility

The current API's `main.ts` calls `app.listen()`, which is suitable for a conventional Node.js server but is not, by itself, a Vercel Functions request handler. Vercel deployment needs a Node.js function entrypoint that initializes the Nest application once per warm instance and exports/forwards the underlying Express handler using Vercel's supported Node.js Functions pattern.

Before deploying, implement and test that serverless adapter and configure the Vercel project to build the API package from the monorepo. Do not set `runtime = 'edge'` for the API route. Keep the frontend and API deployment boundaries explicit; only server-side API functions may read `DATABASE_URL`.

Vercel Node.js Functions provide the full Node.js runtime. The Edge Runtime is a restricted V8/Web API environment and does not support the current `pg` TCP driver. References:
- Vercel Functions: https://vercel.com/docs/functions/runtimes/node-js
- Vercel Edge Runtime API limitations: https://vercel.com/docs/functions/runtimes/edge
- Vercel's current guidance prefers Node.js Functions for Node-dependent server workloads.

## Node.js `pg` runtime requirements

When the API is deployed as a Vercel Node.js Function:

- Reuse a single module-scoped/shared `pg.Pool` per warm function instance; do not create a pool per request.
- Start with `max: 1` per warm instance. Increase only after measuring queueing and connection headroom.
- Consider Vercel Fluid Compute for safe reuse across concurrent invocations. Verify the current deployment setting and lifecycle behavior before relying on warm-instance reuse.
- Keep TLS mandatory (`sslmode=require`, or equivalent driver SSL configuration).
- Set bounded connection and idle timeouts appropriate to the function's execution limits.
- Account for horizontal scale: potential client connections are approximately warm instances multiplied by the per-instance pool maximum.
- Do not rely on session state surviving between transactions. Avoid session-level `SET`, temporary tables across transactions, session advisory locks, `LISTEN/NOTIFY`, and cursors that outlive a transaction.
- Do not use named prepared statements with the shared transaction pooler. Review every query configuration passed to `pg` and ensure no `name` is set. Re-test transaction workflows using the actual pooler endpoint.
- Consider Vercel's database-pool lifecycle guidance (including `attachDatabasePool` from `@vercel/functions`) so idle connections can be closed before a Fluid Compute instance suspends. Adopt it only after validating compatibility with the installed Vercel runtime/package version.
- Do not use Postgres.js with its default query pipelining for this connection path; use a driver/configuration whose transaction-pooler behavior is verified.

## Credential and access boundaries

- Use a dedicated PostgreSQL login for the API runtime, not the `postgres` owner credential, once the least-privilege role migration is approved and tested.
- With the shared pooler, a custom PostgreSQL role uses the pooler username format `<role>.<project-ref>`; copy exact connection details from the dashboard.
- Keep the migration identity separate from the API runtime identity.
- Store `DATABASE_URL` in Vercel Environment Variables as a server-only secret for the API function. Do not use a `NEXT_PUBLIC_` prefix.
- Never expose database credentials, Supabase `service_role` keys, or secret keys to the browser, game SDK, or public environment variables.
- Keep GAME9K application tables in a private, non-exposed schema (proposed: `game9k`) and grant only reviewed operations to the runtime role.
- The API remains the authorization boundary. Do not add `auth.uid()` RLS policies on the assumption that a plain `pg` connection automatically forwards the caller's JWT.

## Current Supabase project state (checked 2026-12-01)

- Project status: `ACTIVE_HEALTHY`.
- Region: `ap-southeast-1` (Singapore).
- PostgreSQL: 17.12.
- No GAME9K application migrations are registered in Supabase.
- No GAME9K application tables have been deployed.
- No schema, roles, grants, secrets, or production connection settings were changed by this decision.

No production database changes are included in this decision.

## Deployment checklist

- [ ] Configure the API as a Vercel Node.js Function; do not use Edge Runtime for the NestJS/`pg` API.
- [ ] Implement and test a Vercel function adapter; current `main.ts` uses `app.listen()` and is not a function handler.
- [ ] Configure the monorepo build/output settings for the API function.
- [ ] Copy the Transaction pooler URI from the Game9K project's Connect panel; do not invent the pooler hostname.
- [ ] Create a dedicated runtime PostgreSQL login and grant only reviewed application permissions.
- [ ] Create a separate migration identity and restrict its use to a controlled deployment job.
- [ ] Configure the server-only `DATABASE_URL` Vercel environment secret with TLS required.
- [ ] Use one shared `pg.Pool` per warm instance, initially `max: 1`.
- [ ] Verify no named prepared statements or unsupported session-state assumptions remain.
- [ ] Test Vercel Fluid Compute/pool lifecycle behavior if enabled.
- [ ] Apply private-schema migrations only after reviewing the complete migration and privilege plan.
- [ ] Smoke-test provisioning, RBAC grant/revoke plus same-transaction audit insertion, and append-only protections through the actual transaction pooler.
- [ ] Run negative privilege tests with the actual runtime credential.
- [ ] Verify connection counts under expected Vercel concurrency before production rollout.

## References

- Supabase: [Connect to your database](https://supabase.com/docs/guides/database/connecting-to-postgres)
- Supabase: [Connection pooling and limits](https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits)
- Vercel: [Node.js Functions runtime](https://vercel.com/docs/functions/runtimes/node-js)
- Vercel: [Edge Runtime](https://vercel.com/docs/functions/runtimes/edge)

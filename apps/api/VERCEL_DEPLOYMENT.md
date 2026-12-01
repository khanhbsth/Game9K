# Vercel API deployment

The API is deployed as a single Vercel Node.js Function using the Express application
exported from `src/index.ts`. Do not select the Edge Runtime: NestJS's Express
adapter and the PostgreSQL `pg` driver require the Node.js runtime.

## Vercel project settings

Create a separate Vercel project connected to this repository:

- Project name: `Game9K API`
- Root Directory: `apps/api`
- Node.js version: 24 (the repository requires Node.js >=22.12.0)
- Install Command: `cd ../.. && npm ci` (install the monorepo workspaces from the repository root)
- Framework Preset: Other / Express, if auto-detection does not select Express
- Function region: Singapore (`sin1`), colocated with the Supabase project

The project must be allowed to include files outside its Root Directory so the
root workspace manifest and `package-lock.json` are available during installation.
Leave the Build Command at the detected default; Vercel bundles `src/index.ts`
as the Express function.

## Environment variables

Set these as server-side Vercel environment variables for the API project:

- `DATABASE_URL`: Supabase Shared Transaction Pooler connection string (port 6543),
  using the dedicated runtime database login and TLS.
- `OIDC_ISSUER`
- `OIDC_AUDIENCE`
- `OIDC_JWKS_URL`
- `WEB_ORIGIN`: exact production origin of the separate Web project.

Do not prefix secrets with `NEXT_PUBLIC_` and do not expose the database URL to
browser or game clients. Keep migration credentials out of the runtime project.

The API shares one lazy PostgreSQL pool per warm Node.js function instance. The
initial pool size is one connection; total possible connections still scale with
the number of concurrent warm instances. Use the transaction pooler, avoid
session-level state and named prepared statements, and keep database migrations
in a separate deployment workflow.

This repository change does not create Vercel projects, configure their dashboard
settings, set environment variables, or apply Supabase schema changes.

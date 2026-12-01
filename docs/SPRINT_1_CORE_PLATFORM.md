# GAME9K Sprint 1 — Core Platform Foundation

## Scope
- Establish npm workspaces for apps/web and apps/api.
- Provide a Next.js learner-facing application shell.
- Provide a NestJS API with health endpoint and OIDC JWT verification using issuer, audience and remote JWKS.
- Provide local PostgreSQL via Docker Compose and environment template.
- Add CI workflow for install, typecheck and build.

## Run locally
1. Install Node.js 20.11+ and Docker Compose.
2. Copy .env.example to .env and set OIDC_ISSUER, OIDC_AUDIENCE and OIDC_JWKS_URL for your identity provider.
3. Start database: docker compose up -d postgres.
4. Install dependencies: npm install.
5. Start API: npm run dev:api (http://localhost:4000/v1/health).
6. Start web: npm run dev:web (http://localhost:3000).

## API endpoints
- GET /v1/health — public process health.
- GET /v1/me — protected; requires a JWT signed by the configured OIDC issuer, valid for configured audience and containing sub.

## Security notes
- No development bypass or hard-coded JWT secret is provided.
- OIDC is intentionally fail-closed when configuration is missing.
- Production deployment must add issuer-specific claim mapping, account provisioning, rate limits, structured audit events, secret management, CORS origin allowlisting, CSRF/session design if cookies are used, and automated security tests.
- The /me endpoint currently returns verified identity claims only; it does not yet provision or read the users table.
- PostgreSQL is a local development service. No migration is automatically applied by the app yet.

## Acceptance checks
- npm install completes.
- npm run typecheck passes for both workspaces.
- npm run build passes for both workspaces.
- GET /v1/health returns { status: "ok", service: "game9k-api" }.
- GET /v1/me without a valid bearer token returns 401.
- GET /v1/me with a valid configured OIDC token returns identity_subject.

## Not in Sprint 1
- Funding execution, payments, token issuance or investment commitments.
- XP issuance or game-event ingestion.
- Production-ready account provisioning, guardian verification or child-account policy.

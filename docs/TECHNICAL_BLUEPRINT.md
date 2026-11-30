# GAME9K Technical Blueprint v1.0

## Reference architecture
- Frontend: Next.js / React
- Backend: NestJS / TypeScript
- Primary database: PostgreSQL
- Cache/queues: Redis
- Game runtime: HTML5 in isolated iframe
- Media: object storage + CDN
- API: REST / OpenAPI
- Start with a modular monolith; split services only when scale and team boundaries justify it.

## Logical modules
Identity & Access; Catalog & Discovery; Curation; Game Runtime; Game Event Ingestion; Loyalty Engine; Community; Creator Studio; Launchpad; Notifications; Admin & Audit.

## Trust boundaries
The game client is untrusted. It may submit telemetry and completion evidence, but the server validates event signatures, session ownership, rate limits and scoring rules before issuing XP or achievements.

## Loyalty ledger
Use append-only award/reversal records. Make event processing idempotent. Keep XP as non-transferable platform points unless a separately approved product/legal design changes this.

## Launchpad state model
Project → Version → Funding Round (draft/review/published/closed) → Milestone → Evidence → Verification. Record immutable audit events for approvals and milestone decisions.

## Security baseline
RBAC, MFA for privileged users, least privilege, input validation, rate limiting, audit logging, secure session handling, encrypted transport/storage, backups, abuse monitoring and isolated game execution.

## Funding execution gate
Financial execution, token issuance and investment rights are disabled pending legal and commercial approval. Initial release supports project showcase, version/milestone tracking and non-binding interest registration only.

## Deployment recommendation
CI/CD with separate dev/staging/production environments, managed PostgreSQL, Redis, object storage, CDN, secrets manager, centralized logs/metrics and automated backups.

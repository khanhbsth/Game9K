# GAME9K Source Review Notes — main branch

**Review scope:** current main branch as inspected for MVP build planning. This is a focused source review, not a penetration test or production security certification.

## Confirmed repository components
- Learner/Creator/Admin/Launchpad screen specification.
- Sprint sequence and backlog IDs G9K-001 through G9K-034.
- PostgreSQL schema and migration 002 hardening.
- Baseline OpenAPI and additive Admin/Creator API draft.
- Browser Game SDK TypeScript implementation.
- Admin CMS HTML prototype and separate inline JavaScript.

## Findings and required follow-up

### High priority before any pilot
1. **Prototype trust boundary:** Admin CMS uses in-browser demo records and UI-side role simulation. Never expose this as a real admin console or treat its buttons as authorization. Replace with authenticated backend calls and server-side RBAC.
2. **SDK API origin allowlist:** SDK validates HTTPS (with localhost exception) but accepts any HTTPS API base URL from the bootstrap message. Production player shell should only issue a bootstrap whose API origin is in an explicit allowlist; SDK should also validate against configured API origins.
3. **Server-side separation of duties:** creator/reviewer/publisher separation must compare authenticated actor IDs and scoped roles on every command. UI role pills are informational only.
4. **Launch ticket lifecycle:** implement single-use ticket consumption, revocation, audience/scope validation, expiry and no-log guarantees. Add tests for duplicate and expired tickets.
5. **Database access controls:** migration 002 adds append-only triggers to xp_ledger and audit_events, but database grants, RLS policy, migration role separation and operational break-glass controls remain to be specified and tested.

### Medium priority
6. **SDK retry behavior:** tests should cover network ambiguity, 5xx retry with identical event ID/sequence, 4xx non-retry behavior and ticket expiry during retry. Review whether retryPending should retain pending events only for retryable outcomes.
7. **Bootstrap validation:** validate api_base_url origin, allowed schemes, session ID format, ticket size and expiry bounds; reject duplicate or conflicting bootstrap messages.
8. **API contract completeness:** additive OpenAPI file references components such as IdempotencyKey correctly within itself, but the baseline and additions must be merged and validated as a single contract; flesh out concrete response schemas, error model and auth scopes.
9. **Schema consistency:** validate all enum/state transitions, foreign-key ownership boundaries, version publication invariants and project/funding-round consistency through constraints and service-level tests.
10. **Audit immutability:** triggers prevent update/delete via ordinary operations, but privileged DB owners can bypass. Restrict roles and consider external append-only export/retention.

### Product/governance
11. Confirm target ages and guardian policy before child accounts or public leaderboards.
12. Define education rubric ownership, reviewer training, conflict rules and appeal process.
13. Keep Launchpad financial execution disabled. The current schema's funding execution guard requires legal/operations/instrument/terms/payment partner references, and migration 002 adds a hard false constraint for MVP.
14. The exact commercial/legal meaning of “Option B” is not present in the current repository files reviewed. Do not infer it from the phrase alone; retrieve the prior decision/term sheet and encode it as a reviewed rights matrix.

## Review limitations
- No production deployment, credentials, infrastructure or live API was available.
- No automated test suite or CI result was inspected in this review.
- This review does not establish compliance with Vietnamese or other laws.

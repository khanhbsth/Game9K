# GAME9K MVP Build Plan v1.0

**Status:** Proposed execution plan derived from the current `main` branch source.  
**Baseline reviewed:** UI Screen Spec v1.0; Sprint Sequence v1.0; Backlog v1.0 (G9K-001–034); API additions v1.0 draft; migrations 001/002; Game SDK v1.0; Admin CMS HTML/JS prototype.  
**Important:** This plan is not a delivery-date commitment. Sprint duration and capacity must be estimated by the delivery team.

## 1. Current repository baseline

The current repository contains:
- Product, technical and developer execution documentation.
- UI screen specification for Learner Portal, Creator Studio, Admin CMS and Launchpad.
- Proposed sprint sequence and 34-item backlog.
- PostgreSQL baseline schema and MVP integrity migration.
- OpenAPI baseline and additive Creator/Admin draft.
- TypeScript browser Game SDK reference implementation.
- Admin CMS HTML prototype with separate review/publish flows.
- DOCX reference documents.

This is a specification/prototype repository, not yet a running production service. README path descriptions should be kept aligned with actual repository folders.

## 2. MVP release boundary

### Included
- Authentication and minimal profile.
- Consent, guardian-link and privacy preferences, subject to confirmed target-age policy.
- Curated catalog and game detail.
- Isolated HTML5 player launch with short-lived single-use ticket.
- Server-side game event validation.
- Verified learning records and append-only XP ledger.
- Creator onboarding, game/version drafts and submission.
- Reviewer queue, rubric, conflict declaration and independent publish approval.
- Reports/moderation, audit log, observability and staged release.

### Explicitly excluded
- Public self-publishing.
- Client-authoritative XP, levels or badges.
- Payment collection, escrow/custody, token issuance, investment commitments, revenue-share execution or automated disbursement.
- Any funding execution API or route.

Launchpad post-MVP showcase may expose approved project/version/milestone information and non-binding interest only, with explicit disclosure.

## 3. Sprint 0 — decisions required before implementation

| Decision | Owner | Required output / exit evidence |
|---|---|---|
| Initial age bands and child-account policy | Product + Safety + Legal | Approved age-band taxonomy and guardian/consent decision table |
| Game taxonomy and learning-objective model | Product + Education | Versioned taxonomy and education review rubric |
| Authentication provider and OIDC claims | Engineering + Security | ADR, claim mapping, session/logout behavior |
| Hosting/runtime origins | Platform + Security | Approved origin map, CSP and iframe sandbox policy |
| Build storage and malware scanning | Platform + Security | Upload flow, immutable build reference, SHA-256 and scan gate |
| Privacy/data retention | Privacy + Legal + Engineering | Data inventory, retention schedule, deletion/export workflow |
| Roles and separation of duties | Product + Security | RBAC matrix; creator/reviewer/publisher conflict rules |
| Environments and CI | DevOps | Dev/staging, secret management, lint/typecheck/test/migration pipeline |
| API contract ownership | Backend + Frontend | Baseline/additions merged into one reviewed OpenAPI contract |
| Pilot cohort and support | Product + Operations | Invited pilot plan, incident contact and rollback criteria |

**Sprint 0 exit gate:** no unresolved decision that changes identity, age safety, game isolation, event trust, or publish authority.

## 4. Delivery sequence and acceptance gates

### Sprint 1 — Platform foundation
Backlog: G9K-001 to G9K-004.
- Local development and CI are reproducible.
- OIDC sign-in/out and account status are enforced server-side.
- Profile and consent policy versions are persisted.
- Guardian relationship cannot be asserted by client input.
- Leaderboard visibility defaults to opt-out.
- Tests cover role scoping and consent withdrawal.

### Sprint 2 — Curated catalog
Backlog: G9K-005 to G9K-007, G9K-032.
- Learner endpoints return published games and published versions only.
- Age band, subject and learning-goal filters are enforced on server.
- Game detail shows learning objectives, age band, duration, device and safety metadata.
- Accessibility review covers keyboard, focus, semantic labels and contrast.
- Empty, loading, error, unavailable and permission states are implemented.

### Sprint 3 — Isolated game runtime
Backlog: G9K-008 to G9K-010, G9K-029.
- Launch ticket is short-lived, single-use and scoped to user/game/version/session.
- Ticket is not placed in URL, localStorage, analytics or logs.
- Player iframe uses a dedicated isolated origin and restrictive sandbox/CSP.
- postMessage uses exact target origin; server validates ticket, origin policy, expiry, sequence, event schema, rate and replay.
- Integration tests cover expired/reused ticket, invalid origin, duplicate event, out-of-order sequence and abuse rate.

### Sprint 4 — Learning and Loyalty
Backlog: G9K-011 to G9K-014.
- Only server-verified evidence creates verified learning records.
- XP rules are versioned and evaluated server-side.
- XP ledger is append-only; corrections use compensating entries.
- Idempotency prevents duplicate awards.
- Rest-day/streak policy avoids shame or coercive scarcity.
- Quest completion and daily caps are server evaluated.

### Sprint 5 — Creator and Curation
Backlog: G9K-015 to G9K-020.
- Studio-scoped ownership is enforced.
- Version build reference and SHA-256 are immutable after submission.
- Submission creates a locked review snapshot.
- Reviewers can only access assigned tasks.
- Conflict declaration is mandatory; conflicted reviewer is reassigned.
- All required rubric and safety evidence is present before a decision.
- Publish is a separate permission and separate actor from creator/reviewer.
- All decisions are audited.

### Sprint 6 — Pilot readiness
Backlog: G9K-021, G9K-022, G9K-029, G9K-030, G9K-033, G9K-034.
- Moderation SLA, assignment and appeal workflow tested.
- Audit read access exists; application has no update/delete path for audit records.
- Correlation IDs, metrics, alerts and incident playbook are active.
- Backup restore has been demonstrated.
- E2E regression covers sign-in, browse, launch, verified learning, XP, review, publish and report.
- Staging/UAT, canary and rollback gates are signed off.

### Post-MVP A — Launchpad showcase
Backlog: G9K-023 to G9K-027, G9K-031.
- Only approved project pages are public.
- Planned, submitted and verified milestones are distinct.
- Evidence references and reviewer decisions are auditable.
- Interest registration is explicitly non-binding and stores policy version.
- No payment, pledge, wallet or investment commitment UI/API exists.

### Post-MVP B — Funding governance
No implementation until all required gates are complete:
- Confirm the exact previously selected Option B instrument and rights matrix.
- Legal opinion for each relevant jurisdiction and user category.
- Approved term sheet, risk disclosures and marketing language.
- Payment/custody/settlement partner and operational controls, if applicable.
- AML/KYC, consumer, data, tax and accounting analysis as applicable.
- Security threat model and two-person approval/deployment process.
- Separate product and engineering approval to replace the MVP hard lock.

## 5. Cross-cutting Definition of Done

A backlog item is done only when:
1. Acceptance criteria are testable and pass.
2. Authorization and validation are enforced server-side.
3. Unit/integration tests cover normal, error and abuse paths.
4. Sensitive actions create audit events.
5. Telemetry, alerting and operational ownership exist where relevant.
6. Accessibility and privacy requirements are met.
7. API/schema/docs are updated and reviewed.
8. No secret, production credential or personal data is committed.

## 6. Immediate engineering tasks

1. Create a monorepo application skeleton with separate `apps/web`, `apps/api` and `packages/game-sdk` workspaces.
2. Add CI for lint, typecheck, tests, OpenAPI validation and PostgreSQL migration smoke tests.
3. Consolidate baseline and additive OpenAPI documents; resolve component references and add concrete request/response schemas.
4. Add a migration test database and verify migrations 001 then 002 from an empty database.
5. Replace all prototype-only actions with authenticated API calls before any production-like use.
6. Implement a server-side authorization matrix and negative tests before building admin actions.

## 7. Known source-level review findings

- The Admin CMS HTML/JS is explicitly local mock data; its client-side role labels and decisions are not security controls.
- The SDK reference implementation needs automated tests for malformed bootstrap messages, ticket expiry, origin mismatch, duplicate bootstrap and network retry behavior.
- The SDK API base URL should be constrained to an approved API origin list, not merely a syntactically valid HTTPS URL.
- Review/publish separation must be enforced by backend actor IDs and scoped roles, not by UI state.
- Migration comments recommend append-only controls; migration 002 implements triggers for XP ledger and audit events, but production database role/RLS policy still needs an explicit migration and security review.
- Funding execution hard lock is implemented in migration 002. Do not remove it as part of routine MVP work.
- README currently lists some legacy folder names that differ from actual repository paths; update documentation when normalizing repository structure.

## 8. Definition of MVP pilot success

Pilot success is a Product decision and must be quantified before launch. At minimum, report:
- Learner activation and D7/D30 retention.
- Game detail-to-play conversion.
- Session completion and verified learning-objective completion.
- XP award rejection/duplicate/replay rates.
- Review turnaround time and percentage of submissions returned for changes.
- Safety report rate and time to resolution.
- Accessibility defects and critical security findings.

Do not optimize for raw play time as the primary education outcome.

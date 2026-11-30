# GAME9K Proposed Sprint Sequence v1.0

This is a dependency-based sequence, not a calendar commitment. Sprint length, team capacity and delivery dates must be estimated with the actual team.

| Sequence | Goal | Main backlog | Exit gate |
|---|---|---|---|
| Sprint 0 – Definition | Lock MVP decisions and environments | age-band choice, game taxonomy, education rubric, OIDC, cloud/vendor ADR, privacy threat model | Product decisions logged; development and staging environments approved |
| Sprint 1 – Platform foundation | Identity, profile, consent and CI | G9K-001 to G9K-004 | Authenticated profile and role-scoped access pass tests |
| Sprint 2 – Curated catalog | Discovery and game detail with moderation gates | G9K-005 to G9K-007, G9K-032 | Only approved/published versions are discoverable |
| Sprint 3 – Game runtime | Isolated player and SDK event ingestion | G9K-008 to G9K-010, G9K-029 | Replay, token expiry, bad origin and invalid event tests pass |
| Sprint 4 – Learning & Loyalty | Verified learning record and Passport | G9K-011 to G9K-014 | XP is server-authoritative and ledger is append-only |
| Sprint 5 – Creator & Curation | Submission, rubric, review and publish | G9K-015 to G9K-020 | Creator/reviewer/publisher separation and audit verified |
| Sprint 6 – Pilot readiness | Trust & safety, QA, observability and release | G9K-021, G9K-022, G9K-029, G9K-030, G9K-033, G9K-034 | No critical issue; pilot games and support process ready |
| Post-MVP A – Launchpad showcase | Project/version/milestone transparency and non-binding interest | G9K-023 to G9K-027, G9K-031 | Public display and interest-only controls verified |
| Post-MVP B – Governance review | Reassess model B and financial execution design | Separate legal/finance/security workstream | Signed term sheet/rights matrix, legal opinion and operational approval; separate implementation decision |

## Pilot release gates
- Start with a small set of reviewed games and invited users; do not use public self-publish.
- Confirm target age bands and guardian/consent policy before accepting child accounts.
- Collect only data needed for learning progress, platform safety and product analytics.
- Run abuse tests against event replay, XP farming, creator privilege escalation and reviewer conflict bypass.
- Keep Launchpad money movement, token issuance, investment commitment and revenue-share claims disabled.

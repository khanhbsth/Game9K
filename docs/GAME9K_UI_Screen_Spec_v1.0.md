# GAME9K UI/UX Screen Specification v1.0

## Product-wide design rules
- Language baseline: Vietnamese. UI strings are prepared for English localization; keep labels in a translation dictionary, not embedded in business logic.
- Responsive breakpoints: mobile 360–767 px; tablet 768–1023 px; desktop 1024 px and above. On mobile, convert wide tables into cards and keep primary actions reachable.
- Visual language: premium dark-blue/navy foundation with K1 blue, K2 green, K3 purple as semantic accents. Do not use color alone to communicate status.
- Accessibility: keyboard navigation, visible focus, semantic headings, descriptive labels, captions for video/audio, sufficient contrast, reduced-motion support and screen-reader announcements for dynamic results.
- Education safety: no infinite-scroll default, no autoplay audio, no public exposure of children's sensitive profile/progress, no shame-based streak loss or scarcity pressure.
- Every screen has loading, empty, error, offline/retry, permission-denied and content-unavailable states where applicable.

## Learner Portal
| ID | Screen | Purpose | Main components/actions | Key states |
|---|---|---|---|---|
| LRN-01 | Discover Home | Curated gateway | Hero collection; Continue Playing; Recommended; subject/age rows; search; filters | personalized, new user, no recommendations |
| LRN-02 | Search & Filter | Find age-appropriate games | Query, age band, subject, learning goal, duration, device filters; sort by relevance | no results, filter applied, request failed |
| LRN-03 | Game Detail | Support informed selection | Cover, summary, learning objectives, age band, duration, supported devices, privacy/safety info, creator, review status; Play | playable, unavailable, guardian approval required |
| LRN-04 | Player Shell | Safe launch and return | Fullscreen option, exit, help/report, connection state; launch iframe on isolated origin | ticket loading, game ready, session ended, blocked game |
| LRN-05 | Learning Summary | Explain verified progress | Objectives attempted/completed, assessment evidence, strengths and next suggestions | verified, pending verification, no learning record |
| LRN-06 | Passport | Loyalty overview | XP, level progress, streak, quests, badges, history; opt-in leaderboard | first day, active streak, rest day, no XP |
| LRN-07 | Quest Detail | Make goals understandable | Objective, time estimate, eligible actions, progress and reward disclosure | assigned, in progress, completed, expired |
| LRN-08 | Privacy & Family | Manage age and consent settings | Profile visibility, leaderboard opt-in, guardian link, export/delete request route | guardian verification pending, consent withdrawn |

## Creator Studio
| ID | Screen | Purpose | Main components/actions | Key states |
|---|---|---|---|---|
| CRT-01 | Studio Onboarding | Verify creator/studio | Studio profile, contact, ownership and IP declarations | draft, submitted, verified, changes requested |
| CRT-02 | Creator Dashboard | Track studio work | Games, submissions, review tasks, analytics snapshots, project updates | empty studio, active work, restricted |
| CRT-03 | Game Editor | Manage game metadata | Title, summary, description, age band, learning goals, subject tags, safety metadata | draft, validation errors, saved |
| CRT-04 | Version & Build Manager | Attach immutable build | Version number, runtime, build upload, SHA-256, changelog, scan status | uploaded, scanning, scan failed, approved, deprecated |
| CRT-05 | Submission Wizard | Submit to curation | Metadata checklist, education rubric self-check, safety/IP declarations, preview and final submit | incomplete, submitted/locked, changes requested |
| CRT-06 | Review Feedback | Resolve curator feedback | Per-rubric score, reviewer comments, evidence, resubmit changes | open, addressed, resubmitted, closed |
| CRT-07 | Project & Milestones | Publish progress | Version scope, deliverables, dates, budget-plan disclosure, milestone evidence and updates | draft, published, overdue, under review |
| CRT-08 | Creator Analytics | Understand engagement | Detail CTR, starts, completions, verified learning outcomes, reports; privacy-safe aggregation | insufficient sample, available |

## Admin CMS
| ID | Screen | Purpose | Main components/actions | Key states |
|---|---|---|---|---|
| ADM-01 | Operations Dashboard | Queue health and risk | Pending review, overdue review, safety reports, milestone reviews, system alerts | healthy, backlog warning, incident |
| ADM-02 | Game Review Queue | Assign and filter submissions | Status, age audience, subject, submitted date, assigned reviewer; bulk assign only | unassigned, assigned, conflict blocked |
| ADM-03 | Review Workbench | Evaluate a specific version | Preview build in sandbox; education rubric; safety/IP checklist; conflict declaration; evidence; request changes/reject/accept | incomplete rubric, conflict declared, decision recorded |
| ADM-04 | Publish Approval | Independent publish decision | Approved version summary, review evidence, separate approver; publish/unpublish/rollback | awaiting approver, published, suspended |
| ADM-05 | Reports & Moderation | Resolve safety issues | Severity, report details, affected user, action, appeal, reason code | open, assigned, resolved, appealed |
| ADM-06 | Project Review | Vet Launchpad showcase page | Creator/studio, project disclosures, risk statement, version and milestone structure | draft, review, approved for display, paused |
| ADM-07 | Milestone Workbench | Verify delivered work | Acceptance criteria, submitted evidence, checklist, decision and reason | pending evidence, under review, accepted, changes requested |
| ADM-08 | Audit & Feature Flags | Inspect sensitive operations | Immutable audit search; feature flags by environment; two-person approval log | read-only audit, flag off, change pending |

## Launchpad public screens
| ID | Screen | Required content | Guardrail |
|---|---|---|---|
| LPD-01 | Project Directory | Searchable, curated project cards and current public status | Show only approved-for-display projects |
| LPD-02 | Project Detail | Studio, game, current version, updates, risks, version history | No implied return, guarantee or investment language |
| LPD-03 | Version Detail | Scope, deliverables, milestone acceptance criteria, timeline and evidence | Clearly identify planned vs verified outputs |
| LPD-04 | Milestone Timeline | Due date, status, evidence summary, reviewer decision and timestamps | Evidence review history is auditable |
| LPD-05 | Interest Registration | Project/round identifier, consent policy, explicit non-binding statement | No payment, pledge, wallet, token purchase or investment commitment |

## Critical interaction rules
1. A creator can submit a game, but cannot approve or publish their own submission.
2. Reviewer must declare no conflict before recording a decision. Conflict means reassignment, not a bypass.
3. Approval and publishing are separate actions; publish requires a different authorized approver.
4. A milestone is shown as verified only after an authorized review decision and evidence reference are recorded.
5. A non-binding interest record is not a pledge, subscription, purchase, investment or contractual commitment.

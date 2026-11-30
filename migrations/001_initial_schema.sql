-- GAME9K Technical Blueprint v1.0 | Reference PostgreSQL schema
-- IMPORTANT: Draft baseline for engineering review. Not production-ready without migrations,
-- data retention, access policies, encryption, index tuning and security review.
-- Funding execution is intentionally excluded. The MVP may only expose project information
-- and non-binding interest registrations. Do not add custody/payment/issuance tables until
-- the exact Option B instrument and legal/operational controls are approved.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE account_status AS ENUM ('pending','active','suspended','closed');
CREATE TYPE game_status AS ENUM ('draft','submitted','in_review','changes_requested','approved','published','suspended','rejected','archived');
CREATE TYPE version_status AS ENUM ('draft','submitted','in_review','approved','published','deprecated','rejected');
CREATE TYPE review_decision AS ENUM ('accept','accept_with_conditions','request_changes','reject');
CREATE TYPE session_status AS ENUM ('created','launched','completed','abandoned','invalidated');
CREATE TYPE project_status AS ENUM ('draft','under_review','published','paused','completed','cancelled');
CREATE TYPE milestone_status AS ENUM ('not_started','in_progress','submitted','under_review','accepted','accepted_with_conditions','changes_requested','rejected','overdue');
CREATE TYPE round_display_status AS ENUM ('draft','under_review','approved_for_display','interest_only','execution_disabled','active','paused','closed');

CREATE TABLE users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_subject TEXT UNIQUE NOT NULL,
  email_hash TEXT,
  display_name TEXT NOT NULL,
  age_band TEXT,
  locale TEXT NOT NULL DEFAULT 'vi-VN',
  status account_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(user_id),
  avatar_ref TEXT,
  learning_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  leaderboard_opt_in BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE consents (
  consent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  consent_type TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('granted','withdrawn','expired')),
  guardian_user_id UUID REFERENCES users(user_id),
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE guardian_links (
  guardian_user_id UUID NOT NULL REFERENCES users(user_id),
  dependent_user_id UUID NOT NULL REFERENCES users(user_id),
  relationship_type TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending','verified','revoked')),
  verified_at TIMESTAMPTZ,
  PRIMARY KEY (guardian_user_id, dependent_user_id)
);

CREATE TABLE studios (
  studio_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  legal_name TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  contact_user_id UUID NOT NULL REFERENCES users(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE studio_members (
  studio_id UUID NOT NULL REFERENCES studios(studio_id),
  user_id UUID NOT NULL REFERENCES users(user_id),
  studio_role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (studio_id, user_id)
);

CREATE TABLE games (
  game_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id UUID NOT NULL REFERENCES studios(studio_id),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  description TEXT,
  audience JSONB NOT NULL DEFAULT '{}'::jsonb,
  learning_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  subject_tags TEXT[] NOT NULL DEFAULT '{}',
  safety_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  status game_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE game_versions (
  game_version_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(game_id),
  version_no TEXT NOT NULL,
  build_ref TEXT,
  build_sha256 TEXT,
  runtime_type TEXT NOT NULL DEFAULT 'html5',
  changelog TEXT,
  status version_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (game_id, version_no)
);

CREATE TABLE submissions (
  submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(game_id),
  game_version_id UUID NOT NULL REFERENCES game_versions(game_version_id),
  submitted_by UUID NOT NULL REFERENCES users(user_id),
  status TEXT NOT NULL,
  ip_declaration_ref TEXT,
  safety_declaration JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(submission_id),
  reviewer_user_id UUID NOT NULL REFERENCES users(user_id),
  conflict_declared BOOLEAN NOT NULL DEFAULT false,
  decision review_decision,
  decision_notes TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE review_scores (
  review_score_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES reviews(review_id),
  rubric_key TEXT NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  evidence_ref TEXT,
  UNIQUE (review_id, rubric_key)
);

CREATE TABLE play_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  game_id UUID NOT NULL REFERENCES games(game_id),
  game_version_id UUID NOT NULL REFERENCES game_versions(game_version_id),
  status session_status NOT NULL DEFAULT 'created',
  launch_ticket_jti UUID UNIQUE,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  result_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_play_sessions_user_started ON play_sessions(user_id, started_at DESC);

CREATE TABLE game_events (
  event_id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES play_sessions(session_id),
  event_type TEXT NOT NULL,
  sequence_no BIGINT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  payload JSONB NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (session_id, sequence_no)
);

CREATE TABLE learning_records (
  learning_record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  game_id UUID NOT NULL REFERENCES games(game_id),
  game_version_id UUID NOT NULL REFERENCES game_versions(game_version_id),
  session_id UUID NOT NULL REFERENCES play_sessions(session_id),
  objective_key TEXT NOT NULL,
  evidence_ref TEXT,
  score NUMERIC(7,4),
  status TEXT NOT NULL CHECK (status IN ('pending','verified','rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE loyalty_rules (
  rule_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key TEXT NOT NULL,
  rule_version INTEGER NOT NULL,
  rule_config JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (rule_key, rule_version)
);

CREATE TABLE xp_ledger (
  ledger_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  quantity INTEGER NOT NULL CHECK (quantity <> 0),
  event_type TEXT NOT NULL,
  rule_id UUID REFERENCES loyalty_rules(rule_id),
  source_ref TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  reason_code TEXT,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_xp_ledger_user_created ON xp_ledger(user_id, created_at DESC);

CREATE TABLE quests (
  quest_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  eligibility JSONB NOT NULL DEFAULT '{}'::jsonb,
  completion_rules JSONB NOT NULL,
  reward_rule_id UUID REFERENCES loyalty_rules(rule_id),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft'
);

CREATE TABLE quest_assignments (
  assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id UUID NOT NULL REFERENCES quests(quest_id),
  user_id UUID NOT NULL REFERENCES users(user_id),
  progress JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'assigned',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (quest_id, user_id)
);

CREATE TABLE badges (
  badge_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  criteria JSONB NOT NULL,
  rule_version INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE user_badges (
  user_id UUID NOT NULL REFERENCES users(user_id),
  badge_id UUID NOT NULL REFERENCES badges(badge_id),
  evidence_ref TEXT,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

CREATE TABLE reports (
  report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id UUID REFERENCES users(user_id),
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  reason_code TEXT NOT NULL,
  description TEXT,
  severity TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID REFERENCES users(user_id),
  resolution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE projects (
  project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_id UUID NOT NULL REFERENCES studios(studio_id),
  game_id UUID REFERENCES games(game_id),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  risk_disclosure TEXT,
  conflict_disclosure TEXT,
  status project_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE project_versions (
  project_version_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id),
  version_no TEXT NOT NULL,
  scope_description TEXT NOT NULL,
  deliverables JSONB NOT NULL,
  budget_plan JSONB,
  timeline JSONB,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, version_no)
);

CREATE TABLE milestones (
  milestone_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_version_id UUID NOT NULL REFERENCES project_versions(project_version_id),
  title TEXT NOT NULL,
  acceptance_criteria JSONB NOT NULL,
  owner_user_id UUID REFERENCES users(user_id),
  due_at TIMESTAMPTZ,
  status milestone_status NOT NULL DEFAULT 'not_started',
  verified_by UUID REFERENCES users(user_id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE milestone_evidence (
  evidence_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID NOT NULL REFERENCES milestones(milestone_id),
  submitted_by UUID NOT NULL REFERENCES users(user_id),
  evidence_ref TEXT NOT NULL,
  evidence_type TEXT NOT NULL,
  notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE change_requests (
  change_request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_version_id UUID NOT NULL REFERENCES project_versions(project_version_id),
  requested_by UUID NOT NULL REFERENCES users(user_id),
  reason TEXT NOT NULL,
  scope_impact JSONB NOT NULL,
  timeline_impact JSONB,
  budget_impact JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  decided_by UUID REFERENCES users(user_id),
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE funding_rounds (
  funding_round_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id),
  project_version_id UUID NOT NULL REFERENCES project_versions(project_version_id),
  milestone_id UUID REFERENCES milestones(milestone_id),
  round_key TEXT NOT NULL,
  display_status round_display_status NOT NULL DEFAULT 'execution_disabled',
  participation_mode TEXT NOT NULL DEFAULT 'interest_only',
  instrument_code TEXT,
  terms_version TEXT,
  legal_approval_ref TEXT,
  operations_approval_ref TEXT,
  payment_partner_ref TEXT,
  execution_enabled BOOLEAN NOT NULL DEFAULT false,
  target_amount NUMERIC(18,2),
  currency CHAR(3),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, round_key),
  CHECK (execution_enabled = false OR (legal_approval_ref IS NOT NULL AND operations_approval_ref IS NOT NULL AND instrument_code IS NOT NULL AND terms_version IS NOT NULL AND payment_partner_ref IS NOT NULL))
);

CREATE TABLE interest_registrations (
  interest_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funding_round_id UUID NOT NULL REFERENCES funding_rounds(funding_round_id),
  user_id UUID NOT NULL REFERENCES users(user_id),
  consent_policy_version TEXT NOT NULL,
  is_non_binding BOOLEAN NOT NULL DEFAULT true CHECK (is_non_binding = true),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (funding_round_id, user_id)
);

CREATE TABLE roles (
  role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_key TEXT UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE user_roles (
  user_role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id),
  role_id UUID NOT NULL REFERENCES roles(role_id),
  scope_type TEXT NOT NULL DEFAULT 'global',
  scope_id UUID,
  granted_by UUID REFERENCES users(user_id),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_user_roles_global
  ON user_roles(user_id, role_id) WHERE scope_type = 'global' AND scope_id IS NULL;
CREATE UNIQUE INDEX uq_user_roles_scoped
  ON user_roles(user_id, role_id, scope_type, scope_id) WHERE scope_id IS NOT NULL;

CREATE TABLE moderation_cases (
  moderation_case_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES reports(report_id),
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID REFERENCES users(user_id),
  decision TEXT,
  decision_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE appeals (
  appeal_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderation_case_id UUID NOT NULL REFERENCES moderation_cases(moderation_case_id),
  appealed_by UUID NOT NULL REFERENCES users(user_id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted',
  decided_by UUID REFERENCES users(user_id),
  decision TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ
);

CREATE TABLE feature_flags (
  feature_key TEXT NOT NULL,
  environment TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users(user_id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (feature_key, environment)
);

CREATE TABLE project_updates (
  project_update_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id),
  project_version_id UUID REFERENCES project_versions(project_version_id),
  created_by UUID NOT NULL REFERENCES users(user_id),
  update_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  evidence_ref TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_events (
  audit_event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(user_id),
  action TEXT NOT NULL,
  object_type TEXT NOT NULL,
  object_id TEXT NOT NULL,
  before_state JSONB,
  after_state JSONB,
  reason_code TEXT,
  correlation_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_events_object ON audit_events(object_type, object_id, created_at DESC);

CREATE TABLE approval_records (
  approval_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_type TEXT NOT NULL,
  subject_id UUID NOT NULL,
  approval_type TEXT NOT NULL,
  approver_user_id UUID NOT NULL REFERENCES users(user_id),
  decision TEXT NOT NULL CHECK (decision IN ('approved','rejected','revoked')),
  evidence_ref TEXT,
  notes TEXT,
  decided_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Recommended database-level controls to add after role design:
-- 1) Separate app roles for read/write/migrations; no app superuser.
-- 2) RLS for user-scoped records if direct multi-tenant access is used.
-- 3) Trigger/permissions preventing UPDATE/DELETE on xp_ledger and audit_events.
-- 4) Append-only object storage versioning for milestone evidence and build artefacts.
-- 5) Funding execution must have a separate deployment/config approval process.
-- 6) Seed roles with explicit scopes; do not trust client-provided role names.
-- 7) Review moderation and appeal access against age/safety policy.

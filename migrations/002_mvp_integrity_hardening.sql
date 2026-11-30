-- GAME9K additive hardening migration 002
-- Run only after migration 001_initial_schema.sql on a non-production database first.
-- Scope: MVP controls only. This intentionally hard-locks all funding execution.
BEGIN;

-- Query indexes used by Learner Portal, Creator Studio, Admin CMS and Launchpad.
CREATE INDEX IF NOT EXISTS idx_games_status_updated
  ON games(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_versions_game_status
  ON game_versions(game_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status_submitted
  ON submissions(status, submitted_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_decided
  ON reviews(reviewer_user_id, decided_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_game_events_session_received
  ON game_events(session_id, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_records_user_verified
  ON learning_records(user_id, verified_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_milestones_version_status_due
  ON milestones(project_version_id, status, due_at);
CREATE INDEX IF NOT EXISTS idx_project_updates_publication
  ON project_updates(project_id, published_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_reports_status_created
  ON reports(status, severity, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_events_actor_created
  ON audit_events(actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interest_registrations_user_created
  ON interest_registrations(user_id, created_at DESC);

-- Append-only tables: corrections are represented by compensating entries or new events.
CREATE OR REPLACE FUNCTION game9k_reject_append_only_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'GAME9K append-only record cannot be updated or deleted: %. Use a compensating/new record.', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_xp_ledger_append_only ON xp_ledger;
CREATE TRIGGER trg_xp_ledger_append_only
  BEFORE UPDATE OR DELETE ON xp_ledger
  FOR EACH ROW EXECUTE FUNCTION game9k_reject_append_only_mutation();

DROP TRIGGER IF EXISTS trg_audit_events_append_only ON audit_events;
CREATE TRIGGER trg_audit_events_append_only
  BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION game9k_reject_append_only_mutation();

-- MVP safety lock: public project pages and non-binding interest only.
-- A future legal-approved funding execution release MUST replace this constraint
-- in a separately reviewed migration with two-person approval and deployment controls.
ALTER TABLE funding_rounds
  ADD CONSTRAINT chk_funding_execution_disabled_mvp
  CHECK (execution_enabled = false) NOT VALID;
ALTER TABLE funding_rounds
  VALIDATE CONSTRAINT chk_funding_execution_disabled_mvp;

-- Interest registration must remain explicit and non-binding.
ALTER TABLE interest_registrations
  ADD CONSTRAINT chk_interest_policy_version_nonempty
  CHECK (length(trim(consent_policy_version)) > 0) NOT VALID;
ALTER TABLE interest_registrations
  VALIDATE CONSTRAINT chk_interest_policy_version_nonempty;

COMMIT;

-- Rollback note (manual and reviewed):
-- DROP INDEX ...; DROP TRIGGER ...; DROP FUNCTION game9k_reject_append_only_mutation();
-- ALTER TABLE funding_rounds DROP CONSTRAINT chk_funding_execution_disabled_mvp;
-- ALTER TABLE interest_registrations DROP CONSTRAINT chk_interest_policy_version_nonempty;
-- Do not execute rollback in production as a shortcut to enable funding.

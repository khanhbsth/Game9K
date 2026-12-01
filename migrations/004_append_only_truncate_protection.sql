-- GAME9K append-only TRUNCATE protection.
-- Row-level UPDATE/DELETE triggers do not fire for TRUNCATE, so protect the
-- append-only ledgers with statement-level BEFORE TRUNCATE triggers as well.
-- This is defense in depth; production DB roles must still deny unnecessary
-- TRUNCATE/ALTER privileges and must not own these tables.

BEGIN;

CREATE OR REPLACE FUNCTION game9k_reject_append_only_truncate()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'GAME9K append-only table cannot be truncated: %', TG_TABLE_NAME;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_events_no_truncate ON audit_events;
CREATE TRIGGER trg_audit_events_no_truncate
  BEFORE TRUNCATE ON audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION game9k_reject_append_only_truncate();

DROP TRIGGER IF EXISTS trg_xp_ledger_no_truncate ON xp_ledger;
CREATE TRIGGER trg_xp_ledger_no_truncate
  BEFORE TRUNCATE ON xp_ledger
  FOR EACH STATEMENT EXECUTE FUNCTION game9k_reject_append_only_truncate();

COMMIT;

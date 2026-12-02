-- GAME9K Runtime MVP: opaque one-time launch tickets and session-scoped event credentials.
-- Depends on the curation schema (studios/games/game_versions) and core users table.
-- Commit to source control first. Production application is gated on migration-baseline reconciliation.

BEGIN;

CREATE TABLE IF NOT EXISTS public.play_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE RESTRICT,
  game_id UUID NOT NULL REFERENCES public.games(game_id) ON DELETE RESTRICT,
  game_version_id UUID NOT NULL,
  game_origin TEXT NOT NULL,
  api_audience TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'launched', 'completed', 'abandoned', 'invalidated')),
  launch_ticket_hash CHAR(64) NOT NULL UNIQUE,
  launch_ticket_expires_at TIMESTAMPTZ NOT NULL,
  launch_ticket_consumed_at TIMESTAMPTZ,
  event_token_hash CHAR(64) UNIQUE,
  event_token_expires_at TIMESTAMPTZ,
  last_event_sequence BIGINT NOT NULL DEFAULT 0 CHECK (last_event_sequence >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  launched_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  abandoned_at TIMESTAMPTZ,
  CONSTRAINT play_sessions_version_matches_game_fk
    FOREIGN KEY (game_version_id, game_id)
    REFERENCES public.game_versions(game_version_id, game_id),
  CONSTRAINT play_sessions_ticket_consumption_consistency CHECK (
    (status = 'created' AND launch_ticket_consumed_at IS NULL AND event_token_hash IS NULL)
    OR (status IN ('launched', 'completed') AND launch_ticket_consumed_at IS NOT NULL)
    OR status IN ('abandoned', 'invalidated')
  ),
  CONSTRAINT play_sessions_event_credential_consistency CHECK (
    (event_token_hash IS NULL AND event_token_expires_at IS NULL)
    OR (event_token_hash IS NOT NULL AND event_token_expires_at IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_play_sessions_one_active_per_player
  ON public.play_sessions(player_user_id)
  WHERE status IN ('created', 'launched');
CREATE INDEX IF NOT EXISTS idx_play_sessions_player_created
  ON public.play_sessions(player_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_play_sessions_expiring
  ON public.play_sessions(launch_ticket_expires_at, event_token_expires_at)
  WHERE status IN ('created', 'launched');

CREATE TABLE IF NOT EXISTS public.game_events (
  game_event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.play_sessions(session_id) ON DELETE CASCADE,
  event_id UUID NOT NULL,
  sequence BIGINT NOT NULL CHECK (sequence > 0),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'game_started', 'learning_objective_completed', 'game_completed'
  )),
  payload JSONB NOT NULL,
  payload_sha256 CHAR(64) NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT game_events_session_event_unique UNIQUE (session_id, event_id),
  CONSTRAINT game_events_session_sequence_unique UNIQUE (session_id, sequence),
  CONSTRAINT game_events_payload_size CHECK (octet_length(payload::text) <= 16384)
);

CREATE INDEX IF NOT EXISTS idx_game_events_session_received
  ON public.game_events(session_id, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_events_type_received
  ON public.game_events(event_type, received_at DESC);

ALTER TABLE public.play_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.play_sessions, public.game_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.play_sessions TO game9k_api_runtime;
GRANT SELECT, INSERT ON public.game_events TO game9k_api_runtime;

CREATE POLICY game9k_runtime_play_sessions_select
  ON public.play_sessions FOR SELECT TO game9k_api_runtime USING (true);
CREATE POLICY game9k_runtime_play_sessions_insert
  ON public.play_sessions FOR INSERT TO game9k_api_runtime WITH CHECK (true);
CREATE POLICY game9k_runtime_play_sessions_update
  ON public.play_sessions FOR UPDATE TO game9k_api_runtime USING (true) WITH CHECK (true);
CREATE POLICY game9k_runtime_game_events_select
  ON public.game_events FOR SELECT TO game9k_api_runtime USING (true);
CREATE POLICY game9k_runtime_game_events_insert
  ON public.game_events FOR INSERT TO game9k_api_runtime WITH CHECK (true);

COMMIT;

# Game Session Launch and Event Security Contract

**Status:** Runtime API/schema MVP implemented in source control; production readiness and actual game launch remain gated on migration reconciliation, environment configuration, and a verified artifact URL contract.  
**Scope:** G9K-008 launch tickets, G9K-009 SDK events, and G9K-010 replay/sequence controls.

## 1. Current implementation gap

The repository now contains:
- Authenticated session creation for a published game/version.
- Atomic one-time launch-ticket exchange for a separate event credential.
- Session-scoped event ingestion with strict payload validation, idempotent event IDs, ordered sequence enforcement, and rate limiting.
- A source-controlled migration for `play_sessions` and `game_events`; it has **not** been applied to Supabase.
- An SDK client contract that consumes the launch ticket once and keeps the event credential in memory only.

The API endpoints are registered under `/v1/game-sessions`. Production use remains gated on migration reconciliation and exact environment configuration. Session issuance does not resolve a playable artifact URL and therefore does not itself enable iframe launch. CORS accepts only the configured player-shell origins and the exact origins in `GAME9K_ALLOWED_GAME_ORIGINS`.

## 2. Required trust boundaries

1. The authenticated player shell, not the game iframe, requests a launch for a specific published game version.
2. The server derives the player identity from the authenticated session. Never accept a user ID supplied by the iframe as authority.
3. The server verifies that the game and exact version are published and eligible for launch.
4. The server binds the launch to one session, player, game, version, approved game origin, and intended API audience.
5. The game iframe receives bootstrap data only through exact-origin `postMessage`; the shell uses an exact `targetOrigin`, never `*`.
6. The SDK validates the message source and exact host/API origin allowlists before accepting bootstrap.
7. Client-reported events are evidence, not authoritative learning outcomes. The backend alone decides verified progress, XP, badges, and rewards.

## 3. Proposed ticket protocol

### 3.1 Issue

- Create a `play_sessions` row in `created` state for the authenticated player and a published game version.
- Generate a cryptographically random, high-entropy opaque launch secret. Store only a one-way digest for lookup/verification; never store or log the raw secret.
- Persist a unique ticket digest, expiry, intended API audience, and the bound session/origin context. The raw ticket is returned once and is never stored.
- Return the raw ticket only to the trusted player shell over TLS. Do not put it in a URL, analytics, client storage, or application logs.

### 3.2 Consume exactly once

- The iframe sends the launch ticket to a dedicated consume/exchange endpoint once.
- Consumption must be atomic: concurrent requests using the same ticket can produce at most one successful exchange.
- Verify digest, expiry, revocation, audience, session binding, game/version status, and expected origin context before changing state.
- Transition the session from `created` to `launched` in the same transaction as ticket consumption. A replay, expired ticket, revoked ticket, or invalid binding is rejected.
- On success, return a separate, narrowly scoped session-event credential. The original launch ticket is never accepted for event ingestion after consumption.

### 3.3 Session-event credential

- Bind it to one session and the event-ingestion audience; it must not authorize profile, admin, catalog, or other API operations.
- Keep it in SDK memory only; do not persist it or place it in a URL.
- Enforce expiry and session status on every event request. Session invalidation/revocation must immediately stop further event ingestion.
- Never log the credential. Redact Authorization headers in application, proxy, tracing, and error telemetry.
- Do not silently fall back to the original launch ticket if exchange fails.

**Approved MVP configuration:** launch ticket 5 minutes; session-event credential 60 minutes; one active session per player; 30-minute inactivity timeout; 16 KiB maximum event packet; 30 events per minute per session. Credentials are 256-bit cryptographically random opaque values; only SHA-256 digests are persisted. The API fails closed unless `GAME9K_ALLOWED_GAME_ORIGINS` and `GAME9K_API_BASE_URL` are configured. `GAME9K_ALLOWED_GAME_ORIGINS` is a comma-separated list of exact HTTPS origins; the approved production game origin is `https://games.game9k.com`.

### 3.4 SDK wire contract

The SDK expects the exchange endpoint to return JSON with this exact shape:

```json
{
  "session_id": "<same session UUID>",
  "event_token": "<high-entropy session-scoped opaque credential>",
  "expires_at": "<RFC 3339 timestamp>"
}
```

The SDK validates the returned session ID, token length/format, and future expiry. It stores the event token in memory only and sends it only to the configured API origin. It clears the launch ticket before attempting exchange; if the exchange outcome is ambiguous (for example, a network failure after the server may have consumed the ticket), the SDK refuses to replay it and requires a fresh player-shell launch. Event retries reuse the same event ID/sequence and the separate event credential.

## 4. Event-ingestion requirements

For each `POST /game-sessions/{session_id}/events` request:

1. Authenticate the session-event credential and verify its session/audience binding.
2. Confirm the path session matches the credential and is currently `launched`.
3. Validate the event type against a server allowlist and validate each event payload with a strict schema and size limit. Reject unknown fields where practical.
4. Enforce monotonically increasing sequence numbers atomically per session. Concurrent submissions must not bypass ordering.
5. Make event IDs idempotent. Repeating the same event ID and identical canonical payload returns the original receipt; reusing an ID with different content is rejected.
6. Reject duplicate/out-of-order sequence numbers and events for completed, abandoned, or invalidated sessions.
7. Treat client `occurred_at` as untrusted metadata. Record server `received_at`; never use client timestamps alone to award progress or rewards.
8. Apply per-session and per-account rate/size limits. Return deterministic 4xx errors for invalid requests and retryable statuses only for temporary server failures.
9. Persist the event and sequence advancement in one transaction. Do not award XP directly from the client event handler.

## 5. Session lifecycle

Allowed transitions:

- `created -> launched`: successful one-time ticket consumption.
- `created -> invalidated`: expiry, cancellation, or administrative revocation.
- `launched -> completed`: server-accepted completion flow after validation.
- `launched -> abandoned`: server-side timeout or explicit validated abandonment.
- `launched -> invalidated`: revocation or security intervention.

Terminal states (`completed`, `abandoned`, `invalidated`) cannot return to `launched`. State changes must be conditional/atomic and audited where privileged actors initiate them. Define timeout policy and completion semantics before implementing automatic transitions.

## 6. Required test matrix

- Ticket is bound to the authenticated player, game, exact version, API audience, and approved origin.
- Expired, revoked, malformed, wrong-audience, wrong-session, and wrong-origin tickets are rejected.
- Two simultaneous consumes of one ticket yield exactly one success.
- Raw ticket and session credential never appear in logs, URLs, analytics, or persisted client storage.
- A consumed launch ticket cannot be used for a second exchange or for event ingestion.
- Event credential cannot access any non-event endpoint and cannot be used for another session.
- Event ID replay with identical payload is idempotent; same ID with different payload is rejected.
- Duplicate, skipped, and concurrent sequence numbers are handled atomically.
- Expired credentials and terminal sessions reject events.
- Invalid event types, oversized payloads, malformed scores, and unknown payload keys are rejected.
- Network/5xx retries preserve event ID and sequence; deterministic 4xx failures are not retried.
- Client timestamps cannot override server receipt time or directly trigger XP/rewards.

## 7. Approved MVP policy and remaining gates

1. **Game origin:** `https://games.game9k.com` is the only currently approved production game origin. Additional origins require separate product approval.
2. **Launch ticket:** 5-minute TTL; 256-bit random opaque token; SHA-256 digest only in the database; consumed once transactionally.
3. **Event credential:** 60-minute TTL; separate 256-bit random opaque token; SHA-256 digest only in the database; scoped to one session and the event API.
4. **Concurrency:** one active session per player. Expired/idle sessions are retired before another session is issued.
5. **Idle timeout:** 30 minutes since the last accepted event.
6. **Event limits:** 16 KiB canonical event packet; 30 events per minute per session.
7. **Player identity:** derived from verified Supabase Auth identity and active `public.users` row; no client-supplied player ID.
8. **CORS:** configured player-shell origins plus exact approved game origins only.

### Remaining release gates

- Reconcile the four remote migration-ledger entries with the tracked repository history. The runtime migration depends on curation tables; curation, guardian, privacy, and runtime migrations must not be applied until the baseline is reconciled and reviewed.
- Configure `GAME9K_ALLOWED_GAME_ORIGINS=https://games.game9k.com` and `GAME9K_API_BASE_URL` as the canonical HTTPS API base including `/v1`. No production environment variables have been changed.
- A trusted artifact resolver / immutable game URL is still missing. `build_ref` remains opaque and is never returned as a URL or executed. Session issuance returns ticket, session, game origin, and API audience only; it does not create an iframe URL or enable actual game launch.
- Define event retention, privacy, and operational access before collecting production gameplay data.
- Client events remain evidence only. No XP, badge, reward, wallet, or finance operation is performed by this service.

The source code implements ticket issuance, atomic one-time exchange, event-token validation, idempotent event IDs, strict event schemas, monotonic per-session sequence enforcement, database-backed rate limiting, and terminal session handling. Production use remains disabled until the migration, environment, and artifact gates above are satisfied.

# GAME9K Game SDK v1.0 (reference)

Thin browser client for approved HTML5 games hosted inside the GAME9K isolated player iframe.

## Capabilities and safety
- Receives a one-time launch bootstrap from the trusted player shell via `postMessage`.
- Sends `game_started`, `learning_objective_completed`, and `game_completed` events with unique IDs and monotonic sequence numbers.
- Keeps the launch ticket in memory only; never persists it or puts it in a URL.
- Restricts ticket-bearing API requests to exact origins configured in `trustedApiOrigins`.
- Queues an event only after network failures or temporary HTTP responses (408, 429, 5xx). Deterministic 4xx/409 responses are not queued.
- Does not grant XP, levels, badges, wallet balances, or tokens. The backend validates evidence and decides outcomes.

## Integration
Configure exact player-shell and API origins. Wildcards, URL credentials, query strings, and fragments are rejected. API base URLs may include a path prefix.

```ts
import { Game9KSDK } from "@game9k/game-sdk";

const game9k = new Game9KSDK({
  trustedHostOrigins: ["https://portal.game9k.com"],
  trustedApiOrigins: ["https://api.game9k.com"],
  onReady: () => console.info("GAME9K session ready"),
  onError: (error) => console.error(error),
});
game9k.start();

// Call only after the corresponding game action really occurs.
await game9k.gameStarted();
await game9k.learningObjectiveCompleted({ objective_key: "math.fractions.level_01", score: 0.92 });
await game9k.gameCompleted({ result_code: "completed", score: 0.92 });
```

On network/temporary HTTP errors, call `retryPending()` before emitting another event. Correct deterministic 4xx/409 errors rather than retrying the same rejected packet.

## Player-shell responsibilities
- Backend creates a short-lived, single-use launch ticket scoped to user + game + version + session.
- Shell sends bootstrap with the exact game origin as `targetOrigin`.
- Server validates ticket, session ownership, audience, expiry, sequence, rate limits, event schema and replay/idempotency.
- Never log the ticket or place it in a URL, shared cookie, localStorage, or analytics.

## API contract
Body follows `GameEvent` in `GAME9K_API_OpenAPI_v1.0.yaml`; session ID is carried in:
`POST /game-sessions/{sessionId}/events`.

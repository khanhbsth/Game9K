# GAME9K Game SDK v1.0 (reference)

This SDK is a thin browser client for approved HTML5 games hosted inside the GAME9K isolated player iframe.

## What it does
- Receives a short-lived launch bootstrap from the trusted GAME9K player shell using `postMessage`.
- Sends `game_started`, `learning_objective_completed`, and `game_completed` events.
- Uses a monotonically increasing sequence number and a unique event ID.
- Keeps the launch ticket in memory only and sends it in the Authorization header.
- Preserves the exact event ID/sequence in memory after an ambiguous network/5xx failure; call `retryPending()` before emitting the next event.

## What it deliberately does not do
- No `setXP`, `awardXP`, `setLevel`, `awardBadge`, wallet, or token functions.
- No trusted client-side score or time calculation. The server validates evidence and derives learning outcomes and XP.
- No persistent storage of the launch ticket and no token in query strings.

## Integration
1. The game must be hosted in an approved GAME9K iframe origin.
2. Instantiate `Game9KSDK` with exact trusted host origins (no wildcards).
3. Call `start()` and wait for `onReady`.
4. Send only events the game actually observed. Do not fabricate completion events.
5. Handle network errors in the game UI; call `retryPending()` to resend the same event ID and sequence before emitting another event.

```ts
import { Game9KSDK } from "@game9k/game-sdk";

const game9k = new Game9KSDK({
  trustedHostOrigins: ["https://portal.game9k.com"],
  onReady: () => console.info("GAME9K session ready"),
  onError: (error) => console.error(error),
});

game9k.start();

// Call after the corresponding game action really occurs:
await game9k.gameStarted();
await game9k.learningObjectiveCompleted({
  objective_key: "math.fractions.level_01",
  score: 0.92,
});
await game9k.gameCompleted({ result_code: "completed", score: 0.92 });
```

## Player-shell handshake (server-side responsibilities)
- Backend creates a short-lived, single-use launch ticket scoped to user + game + version + session.
- Player shell sends the bootstrap to the iframe using `postMessage` with the exact game origin as `targetOrigin`.
- The server validates ticket, session ownership, audience, expiry, sequence, rate limits, event schema and replay/idempotency.
- Do not log the ticket. Do not put it into a URL, cookie shared with other subdomains, localStorage or analytics.

## API contract alignment
Body follows `GameEvent` in `GAME9K_API_OpenAPI_v1.0.yaml`; session ID is carried in the route:
`POST /game-sessions/{sessionId}/events`.

/**
 * GAME9K Game SDK v1.0 (reference integration)
 * Sends gameplay evidence only; the backend alone grants XP, badges, levels and rewards.
 * The launch ticket remains in memory and is never persisted or put in a URL.
 */
export const GAME9K_SDK_VERSION = "1.0.0";
/** Maximum serialized event packet size accepted by the reference SDK (16 KiB). */
export const MAX_EVENT_PACKET_BYTES = 16 * 1024;

/** Returns whether a serialized event packet fits the SDK transport limit. */
export function isEventPacketWithinSizeLimit(packet: unknown): boolean {
  try {
    const serialized = JSON.stringify(packet);
    return typeof serialized === "string" &&
      new TextEncoder().encode(serialized).byteLength <= MAX_EVENT_PACKET_BYTES;
  } catch {
    // Circular references and BigInt cannot be sent as JSON; fail closed.
    return false;
  }
}
export type Game9KEventType = "game_started" | "learning_objective_completed" | "game_completed";
export interface LaunchBootstrap { type: "game9k:launch"; session_id: string; launch_ticket: string; api_base_url: string; expires_at: string; }
export interface LearningObjectiveCompletedPayload { objective_key: string; score?: number; evidence_ref?: string; }
export interface GameCompletedPayload { result_code: "completed" | "failed" | "abandoned"; score?: number; }
export interface Game9KClientOptions {
  /** Exact player-shell origins; wildcards are not accepted. */
  trustedHostOrigins: string[];
  /** Exact API origins permitted to receive the launch-ticket Authorization header. */
  trustedApiOrigins: string[];
  onReady?: (sessionId: string) => void;
  onError?: (error: Error) => void;
}
export interface Game9KEventReceipt { event_id: string; accepted: boolean; status: number; }
type EventPacket = { event_id: string; event_type: Game9KEventType; sequence: number; occurred_at: string; payload: object; };
class RetryableGame9KError extends Error {
  constructor(message: string) { super(message); this.name = "RetryableGame9KError"; }
}
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function exactHttpsOrigins(origins: string[], optionName: string): Set<string> {
  if (!Array.isArray(origins) || origins.length === 0) throw new Error(`At least one exact ${optionName} is required.`);
  return new Set(origins.map((origin) => {
    let parsed: URL;
    try { parsed = new URL(origin); } catch { throw new Error(`${optionName} must contain valid exact origins: ${origin}`); }
    if (parsed.origin !== origin || parsed.username || parsed.password ||
        (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && parsed.hostname === "localhost"))) {
      throw new Error(`${optionName} must contain exact HTTPS origins (localhost HTTP allowed): ${origin}`);
    }
    return parsed.origin;
  }));
}
function validateScore(score: number | undefined): void {
  if (score !== undefined && (!Number.isFinite(score) || score < 0 || score > 1))
    throw new Error("score must be a finite number between 0 and 1.");
}
export class Game9KSDK {
  private bootstrap?: LaunchBootstrap;
  private sequence = 0;
  private readonly options: Game9KClientOptions;
  private readonly trustedHostOrigins: Set<string>;
  private readonly trustedApiOrigins: Set<string>;
  private started = false;
  private pendingEvent?: EventPacket;
  private deliveryQueue: Promise<void> = Promise.resolve();

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.deliveryQueue.then(operation);
    this.deliveryQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  constructor(options: Game9KClientOptions) {
    this.options = options;
    this.trustedHostOrigins = exactHttpsOrigins(options.trustedHostOrigins, "trustedHostOrigins");
    this.trustedApiOrigins = exactHttpsOrigins(options.trustedApiOrigins, "trustedApiOrigins");
  }
  start(): void {
    if (this.started) return;
    if (window.parent === window) throw new Error("GAME9K games must be hosted inside the approved player iframe.");
    this.started = true;
    window.addEventListener("message", this.handleMessage);
  }
  destroy(): void {
    window.removeEventListener("message", this.handleMessage);
    this.bootstrap = undefined;
    this.pendingEvent = undefined;
    this.sequence = 0;
    this.started = false;
  }
  isReady(): boolean {
    if (!this.bootstrap) return false;
    const expiry = Date.parse(this.bootstrap.expires_at);
    return Number.isFinite(expiry) && expiry > Date.now();
  }
  async gameStarted(): Promise<Game9KEventReceipt> { return this.send("game_started", {}); }
  async learningObjectiveCompleted(payload: LearningObjectiveCompletedPayload): Promise<Game9KEventReceipt> {
    if (typeof payload.objective_key !== "string" || !payload.objective_key.trim() || payload.objective_key.length > 120)
      throw new Error("objective_key is required and must be at most 120 characters.");
    validateScore(payload.score);
    if (payload.evidence_ref !== undefined &&
        (typeof payload.evidence_ref !== "string" || payload.evidence_ref.length > 500))
      throw new Error("evidence_ref must be a string of at most 500 characters.");
    return this.send("learning_objective_completed", payload);
  }
  async gameCompleted(payload: GameCompletedPayload): Promise<Game9KEventReceipt> {
    if (!["completed", "failed", "abandoned"].includes(payload.result_code)) throw new Error("Unsupported result_code.");
    validateScore(payload.score);
    return this.send("game_completed", payload);
  }
  /** Retry the exact last event after a network/temporary HTTP failure. */
  async retryPending(): Promise<Game9KEventReceipt> {
    return this.enqueue(() => this.retryPendingQueued());
  }
  private async retryPendingQueued(): Promise<Game9KEventReceipt> {
    const packet = this.pendingEvent;
    if (!packet) throw new Error("There is no pending GAME9K event to retry.");
    try {
      const receipt = await this.postPacket(packet);
      this.pendingEvent = undefined;
      return receipt;
    } catch (error) {
      if (!this.isRetryable(error)) { this.pendingEvent = undefined; this.rollbackSequence(packet); }
      throw error;
    }
  }
  private readonly handleMessage = (event: MessageEvent): void => {
    if (event.source !== window.parent || !this.trustedHostOrigins.has(event.origin)) return;
    const data = event.data as Partial<LaunchBootstrap> | undefined;
    if (!data || data.type !== "game9k:launch") return;
    if (this.bootstrap) { this.options.onError?.(new Error("A GAME9K launch bootstrap has already been accepted.")); return; }
    if (typeof data.session_id !== "string" || !UUID_PATTERN.test(data.session_id) ||
        typeof data.launch_ticket !== "string" || !data.launch_ticket.trim() ||
        data.launch_ticket.length > 8192 || /\s/.test(data.launch_ticket) ||
        typeof data.api_base_url !== "string" || typeof data.expires_at !== "string") {
      this.options.onError?.(new Error("Invalid GAME9K launch bootstrap.")); return;
    }
    const expiry = Date.parse(data.expires_at);
    if (!Number.isFinite(expiry) || expiry <= Date.now()) {
      this.options.onError?.(new Error("GAME9K launch ticket has expired or has an invalid expiry.")); return;
    }
    let api: URL;
    try { api = new URL(data.api_base_url); }
    catch { this.options.onError?.(new Error("GAME9K API base URL is invalid.")); return; }
    if (!this.trustedApiOrigins.has(api.origin) || api.username || api.password || api.search || api.hash ||
        (api.protocol !== "https:" && !(api.protocol === "http:" && api.hostname === "localhost"))) {
      this.options.onError?.(new Error("GAME9K API origin is not in trustedApiOrigins or the base URL contains forbidden components."));
      return;
    }
    this.bootstrap = data as LaunchBootstrap;
    window.parent.postMessage({ type: "game9k:ready", sdk_version: GAME9K_SDK_VERSION }, event.origin);
    this.options.onReady?.(data.session_id);
  };
  private async send(eventType: Game9KEventType, payload: object): Promise<Game9KEventReceipt> {
    const payloadSnapshot = JSON.parse(JSON.stringify(payload)) as object;
    return this.enqueue(() => this.sendQueued(eventType, payloadSnapshot));
  }
  private async sendQueued(eventType: Game9KEventType, payloadSnapshot: object): Promise<Game9KEventReceipt> {
    if (!this.bootstrap || !this.isReady()) throw new Error("GAME9K SDK is not initialized or the launch ticket has expired.");
    if (this.pendingEvent) throw new Error("A prior GAME9K event is pending. Call retryPending() before sending another event.");
    // Snapshot caller-owned data before the first request. A retry must resend
    // the exact event payload even if the game mutates its original object.
    const packet: EventPacket = {
      event_id: crypto.randomUUID(), event_type: eventType, sequence: ++this.sequence,
      occurred_at: new Date().toISOString(), payload: payloadSnapshot,
    };
    try { return await this.postPacket(packet); }
    catch (error) {
      if (this.isRetryable(error)) this.pendingEvent = packet;
      else this.rollbackSequence(packet);
      throw error;
    }
  }
  private isRetryable(error: unknown): boolean { return error instanceof RetryableGame9KError; }
  private rollbackSequence(packet: EventPacket): void { if (this.sequence === packet.sequence) this.sequence -= 1; }
  private async postPacket(packet: EventPacket): Promise<Game9KEventReceipt> {
    if (!isEventPacketWithinSizeLimit(packet)) {
      throw new Error(`GAME9K event packet exceeds ${MAX_EVENT_PACKET_BYTES} bytes.`);
    }
    const state = this.bootstrap;
    if (!state || !this.isReady()) throw new Error("GAME9K launch ticket has expired; event was not sent.");
    let response: Response;
    try {
      const base = state.api_base_url.replace(/\/$/, "");
      response = await fetch(`${base}/game-sessions/${state.session_id}/events`, {
        method: "POST",
        headers: { Authorization: `Bearer ${state.launch_ticket}`, "Content-Type": "application/json", "X-SDK-Version": GAME9K_SDK_VERSION },
        body: JSON.stringify(packet), credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
      });
    } catch {
      throw new RetryableGame9KError("Network failure while sending GAME9K event; retry the same event with retryPending().");
    }
    if (response.status === 408 || response.status === 429 || response.status >= 500)
      throw new RetryableGame9KError(`Temporary GAME9K server error (${response.status}); retry the same event with retryPending().`);
    if (!response.ok) {
      if (response.status === 409) throw new Error("GAME9K rejected an out-of-order event or an event ID reused with a different payload (409).");
      throw new Error(`GAME9K event ingestion failed (${response.status}); this event will not be retried automatically.`);
    }
    return { event_id: packet.event_id, accepted: true, status: response.status };
  }
}

/**
 * GAME9K Game SDK v1.0 (reference integration)
 * - Sends gameplay evidence only. It NEVER grants XP, badges, levels or rewards.
 * - The backend validates every event and decides learning outcomes and XP.
 * - The launch ticket remains in memory and is never persisted or put in a URL.
 */

export const GAME9K_SDK_VERSION = "1.0.0";

export type Game9KEventType =
  | "game_started"
  | "learning_objective_completed"
  | "game_completed";

export interface LaunchBootstrap {
  type: "game9k:launch";
  session_id: string;
  launch_ticket: string;
  api_base_url: string;
  expires_at: string;
}

export interface LearningObjectiveCompletedPayload {
  objective_key: string;
  score?: number;
  evidence_ref?: string;
}

export interface GameCompletedPayload {
  result_code: "completed" | "failed" | "abandoned";
  score?: number;
}

export interface Game9KClientOptions {
  /** Exact origin(s) of the trusted GAME9K player shell. Wildcards are not accepted. */
  trustedHostOrigins: string[];
  onReady?: (sessionId: string) => void;
  onError?: (error: Error) => void;
}

export interface Game9KEventReceipt {
  event_id: string;
  accepted: boolean;
  status: number;
}

export class Game9KSDK {
  private bootstrap?: LaunchBootstrap;
  private parentOrigin?: string;
  private sequence = 0;
  private readonly options: Game9KClientOptions;
  private readonly trustedOrigins: Set<string>;
  private started = false;
  private pendingEvent?: { event_id: string; event_type: Game9KEventType; sequence: number; occurred_at: string; payload: object };

  constructor(options: Game9KClientOptions) {
    if (!options.trustedHostOrigins.length) {
      throw new Error("At least one exact trustedHostOrigin is required.");
    }
    this.options = options;
    this.trustedOrigins = new Set(options.trustedHostOrigins.map((origin) => {
      const parsed = new URL(origin);
      if (parsed.origin !== origin || (parsed.protocol !== "https:" && parsed.hostname !== "localhost")) {
        throw new Error(`Origin must be exact and HTTPS (localhost allowed): ${origin}`);
      }
      return parsed.origin;
    }));
  }

  /** Listen for the one-time launch bootstrap from the GAME9K player shell. */
  start(): void {
    if (this.started) return;
    if (window.parent === window) {
      throw new Error("GAME9K games must be hosted inside the approved player iframe.");
    }
    this.started = true;
    window.addEventListener("message", this.handleMessage);
  }

  destroy(): void {
    window.removeEventListener("message", this.handleMessage);
    this.bootstrap = undefined;
    this.parentOrigin = undefined;
    this.started = false;
  }

  isReady(): boolean {
    return Boolean(this.bootstrap && Date.parse(this.bootstrap.expires_at) > Date.now());
  }

  async gameStarted(): Promise<Game9KEventReceipt> {
    return this.send("game_started", {});
  }

  async learningObjectiveCompleted(
    payload: LearningObjectiveCompletedPayload,
  ): Promise<Game9KEventReceipt> {
    if (!payload.objective_key || payload.objective_key.length > 120) {
      throw new Error("objective_key is required and must be at most 120 characters.");
    }
    if (payload.score !== undefined && (payload.score < 0 || payload.score > 1)) {
      throw new Error("score must be between 0 and 1.");
    }
    return this.send("learning_objective_completed", payload);
  }

  async gameCompleted(payload: GameCompletedPayload): Promise<Game9KEventReceipt> {
    if (!["completed", "failed", "abandoned"].includes(payload.result_code)) {
      throw new Error("Unsupported result_code.");
    }
    return this.send("game_completed", payload);
  }

  /** Retry the exact last event after a network/5xx ambiguity; event ID and sequence stay unchanged. */
  async retryPending(): Promise<Game9KEventReceipt> {
    const packet = this.pendingEvent;
    if (!packet) throw new Error("There is no pending GAME9K event to retry.");
    const receipt = await this.postPacket(packet);
    this.pendingEvent = undefined;
    return receipt;
  }

  private readonly handleMessage = (event: MessageEvent): void => {
    if (event.source !== window.parent || !this.trustedOrigins.has(event.origin)) return;
    const data = event.data as Partial<LaunchBootstrap> | undefined;
    if (!data || data.type !== "game9k:launch") return;
    if (typeof data.session_id !== "string" || typeof data.launch_ticket !== "string" ||
        typeof data.api_base_url !== "string" || typeof data.expires_at !== "string") {
      this.options.onError?.(new Error("Invalid GAME9K launch bootstrap."));
      return;
    }
    if (Date.parse(data.expires_at) <= Date.now()) {
      this.options.onError?.(new Error("GAME9K launch ticket has expired."));
      return;
    }
    const api = new URL(data.api_base_url);
    if (api.protocol !== "https:" && api.hostname !== "localhost") {
      this.options.onError?.(new Error("GAME9K API must use HTTPS."));
      return;
    }
    this.bootstrap = data as LaunchBootstrap;
    this.parentOrigin = event.origin;
    window.parent.postMessage({ type: "game9k:ready", sdk_version: GAME9K_SDK_VERSION }, event.origin);
    this.options.onReady?.(data.session_id);
  };

  private async send(
    eventType: Game9KEventType,
    payload: object,
  ): Promise<Game9KEventReceipt> {
    const state = this.bootstrap;
    if (!state || !this.isReady()) {
      throw new Error("GAME9K SDK is not initialized or the launch ticket has expired.");
    }
    if (this.pendingEvent) {
      throw new Error("A prior GAME9K event is pending. Call retryPending() before sending another event.");
    }

    const packet = {
      event_id: crypto.randomUUID(),
      event_type: eventType,
      sequence: ++this.sequence,
      occurred_at: new Date().toISOString(),
      payload,
    };
    try {
      return await this.postPacket(packet);
    } catch (error) {
      // Preserve the same ID/sequence so caller can retry after an ambiguous network failure.
      this.pendingEvent = packet;
      throw error;
    }
  }

  private async postPacket(
    packet: { event_id: string; event_type: Game9KEventType; sequence: number; occurred_at: string; payload: object },
  ): Promise<Game9KEventReceipt> {
    const state = this.bootstrap;
    if (!state || !this.isReady()) {
      throw new Error("GAME9K launch ticket has expired; event was not sent.");
    }
    let response: Response;
    try {
      response = await fetch(
        `${state.api_base_url.replace(/\/$/, "")}/game-sessions/${state.session_id}/events`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${state.launch_ticket}`,
            "Content-Type": "application/json",
            "X-SDK-Version": GAME9K_SDK_VERSION,
          },
          body: JSON.stringify(packet),
          credentials: "omit",
          cache: "no-store",
          referrerPolicy: "no-referrer",
        },
      );
    } catch (error) {
      throw new Error("Network failure while sending GAME9K event; retry the same event with retryPending().");
    }

    if (response.status === 409) {
      throw new Error("GAME9K rejected an out-of-order event or an event ID reused with a different payload (409).");
    }
    if (response.status >= 500) {
      throw new Error(`GAME9K server error (${response.status}); retry the same event with retryPending().`);
    }
    if (!response.ok && response.status !== 202) {
      throw new Error(`GAME9K event ingestion failed (${response.status}).`);
    }
    return { event_id: packet.event_id, accepted: response.status === 202, status: response.status };
  }
}

import { createHash, randomBytes } from 'node:crypto';

export const LAUNCH_TICKET_TTL_SECONDS = 5 * 60;
export const EVENT_CREDENTIAL_TTL_SECONDS = 60 * 60;
export const SESSION_IDLE_TIMEOUT_SECONDS = 30 * 60;
export const MAX_EVENT_BYTES = 16 * 1024;
export const MAX_EVENTS_PER_MINUTE = 30;

export type GameEventType = 'game_started' | 'learning_objective_completed' | 'game_completed';
export interface ValidatedGameEvent {
  event_id: string;
  event_type: GameEventType;
  sequence: number;
  occurred_at: string;
  payload: Record<string, unknown>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashSecret(secret: string): string {
  return createHash('sha256').update(secret, 'utf8').digest('hex');
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value as Record<string, unknown>).sort()
      .map((key) => [key, stableValue((value as Record<string, unknown>)[key])]));
  }
  return value;
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(stableValue(value));
}

export function parseExactHttpsOrigins(value: string | undefined): Set<string> {
  if (!value?.trim()) return new Set();
  const entries = value.split(',').map((entry) => entry.trim());
  if (entries.some((entry) => !entry)) throw new Error('GAME9K_ALLOWED_GAME_ORIGINS contains an empty origin.');
  const origins = entries.map((entry) => {
    let parsed: URL;
    try { parsed = new URL(entry); } catch { throw new Error('Game origin allowlist contains an invalid URL.'); }
    if (parsed.protocol !== 'https:' || parsed.origin !== entry || parsed.hostname.includes('*') ||
        parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      throw new Error('Game origin allowlist must contain exact HTTPS origins only.');
    }
    return parsed.origin;
  });
  return new Set(origins);
}

export function validateGameOrigin(origin: unknown, allowed: Set<string>): string {
  if (typeof origin !== 'string' || !allowed.has(origin)) {
    throw new Error('Requested game origin is not approved.');
  }
  return origin;
}

export function validateApiBaseUrl(value: string | undefined): string {
  if (!value?.trim()) throw new Error('GAME9K_API_BASE_URL is not configured.');
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new Error('GAME9K_API_BASE_URL is invalid.'); }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash ||
      parsed.origin + parsed.pathname.replace(/\/$/, '') !== value.replace(/\/$/, '')) {
    throw new Error('GAME9K_API_BASE_URL must be an HTTPS URL without credentials, query, or fragment.');
  }
  return value.replace(/\/$/, '');
}

export function validateLaunchTicket(ticket: string): boolean {
  return TOKEN.test(ticket);
}

export function validateEventPacket(input: unknown): ValidatedGameEvent {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Event packet must be an object.');
  const packet = input as Record<string, unknown>;
  const allowed = ['event_id', 'event_type', 'sequence', 'occurred_at', 'payload'];
  if (Object.keys(packet).some((key) => !allowed.includes(key)) ||
      allowed.some((key) => !(key in packet))) throw new Error('Event packet contains missing or unsupported fields.');
  if (typeof packet.event_id !== 'string' || !UUID.test(packet.event_id)) throw new Error('event_id must be a UUID.');
  if (!Number.isSafeInteger(packet.sequence) || Number(packet.sequence) < 1) throw new Error('sequence must be a positive safe integer.');
  if (typeof packet.occurred_at !== 'string' || !Number.isFinite(Date.parse(packet.occurred_at))) {
    throw new Error('occurred_at must be a valid timestamp.');
  }
  if (!['game_started', 'learning_objective_completed', 'game_completed'].includes(String(packet.event_type))) {
    throw new Error('Unsupported event_type.');
  }
  if (!packet.payload || typeof packet.payload !== 'object' || Array.isArray(packet.payload)) {
    throw new Error('payload must be an object.');
  }
  const payload = packet.payload as Record<string, unknown>;
  const payloadKeys = Object.keys(payload);
  const scoreValid = payload.score === undefined ||
    (typeof payload.score === 'number' && Number.isFinite(payload.score) && payload.score >= 0 && payload.score <= 1);
  if (!scoreValid) throw new Error('score must be a finite number between 0 and 1.');
  if (packet.event_type === 'game_started' && payloadKeys.length !== 0) throw new Error('game_started payload must be empty.');
  if (packet.event_type === 'learning_objective_completed') {
    if (payloadKeys.some((key) => !['objective_key', 'score', 'evidence_ref'].includes(key)) ||
        typeof payload.objective_key !== 'string' || !payload.objective_key.trim() || payload.objective_key.length > 120 ||
        (payload.evidence_ref !== undefined && (typeof payload.evidence_ref !== 'string' || payload.evidence_ref.length > 500))) {
      throw new Error('learning_objective_completed payload is invalid.');
    }
  }
  if (packet.event_type === 'game_completed') {
    if (payloadKeys.some((key) => !['result_code', 'score'].includes(key)) ||
        !['completed', 'failed', 'abandoned'].includes(String(payload.result_code))) {
      throw new Error('game_completed payload is invalid.');
    }
  }
  const result: ValidatedGameEvent = {
    event_id: packet.event_id,
    event_type: packet.event_type as GameEventType,
    sequence: Number(packet.sequence),
    occurred_at: new Date(packet.occurred_at as string).toISOString(),
    payload,
  };
  if (Buffer.byteLength(canonicalJson(result), 'utf8') > MAX_EVENT_BYTES) throw new Error('Event packet exceeds 16 KiB.');
  return result;
}

import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
  ServiceUnavailableException, TooManyRequestsException, UnauthorizedException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { getDatabasePool } from './database.pool.js';
import {
  canonicalJson, EVENT_CREDENTIAL_TTL_SECONDS, generateOpaqueToken, hashSecret,
  LAUNCH_TICKET_TTL_SECONDS, MAX_EVENTS_PER_MINUTE, parseExactHttpsOrigins,
  SESSION_IDLE_TIMEOUT_SECONDS, validateApiBaseUrl, validateEventPacket,
  validateGameOrigin, validateLaunchTicket, type ValidatedGameEvent,
} from './game-session.security.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class GameSessionsService {
  private pool() { return getDatabasePool('Game runtime database is not configured.'); }
  private allowedOrigins(): Set<string> {
    try { return parseExactHttpsOrigins(process.env.GAME9K_ALLOWED_GAME_ORIGINS); }
    catch { throw new ServiceUnavailableException('Game origin allowlist is invalid.'); }
  }
  private apiBaseUrl(): string {
    try { return validateApiBaseUrl(process.env.GAME9K_API_BASE_URL); }
    catch { throw new ServiceUnavailableException('Game runtime API URL is not configured correctly.'); }
  }

  async createSession(subject: string, input: { game_id: string; game_version_id: string; game_origin: string }) {
    if (!UUID.test(input.game_id) || !UUID.test(input.game_version_id)) throw new NotFoundException('Published game version not found.');
    let gameOrigin: string;\n    try { gameOrigin = validateGameOrigin(input.game_origin, this.allowedOrigins()); }\n    catch { throw new BadRequestException('Requested game origin is not approved.'); }
    const apiBaseUrl = this.apiBaseUrl();
    const ticket = generateOpaqueToken();
    const ticketHash = hashSecret(ticket);
    let client: PoolClient | undefined;
    try {
      client = await this.pool().connect();
      await client.query('BEGIN');
      const actor = await client.query(
        "SELECT user_id FROM public.users WHERE identity_subject = $1 AND status = 'active' FOR SHARE", [subject],
      );
      if (!actor.rows[0]) throw new ForbiddenException('An active GAME9K account is required.');
      const version = await client.query(
        \`SELECT g.game_id, v.game_version_id
           FROM public.games g JOIN public.game_versions v ON v.game_id = g.game_id
          WHERE g.game_id = $1::uuid AND v.game_version_id = $2::uuid
            AND g.status = 'published' AND v.status = 'published'
          FOR SHARE OF g, v\`,
        [input.game_id, input.game_version_id],
      );
      if (!version.rows[0]) throw new NotFoundException('Published game version not found.');
      await client.query(
        \`UPDATE public.play_sessions SET status = 'abandoned', abandoned_at = now()
          WHERE player_user_id = $1::uuid AND status = 'created' AND launch_ticket_expires_at <= now()\`,
        [actor.rows[0].user_id],
      );
      await client.query(
        \`UPDATE public.play_sessions SET status = 'abandoned', abandoned_at = now()
          WHERE player_user_id = $1::uuid AND status = 'launched'
            AND (last_activity_at <= now() - ($2::int * interval '1 second') OR event_token_expires_at <= now())\`,
        [actor.rows[0].user_id, SESSION_IDLE_TIMEOUT_SECONDS],
      );
      const inserted = await client.query(
        \`INSERT INTO public.play_sessions
           (player_user_id, game_id, game_version_id, game_origin, api_audience,
            status, launch_ticket_hash, launch_ticket_expires_at)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, 'created', $6,
                 now() + ($7::int * interval '1 second'))
         RETURNING session_id, launch_ticket_expires_at\`,
        [actor.rows[0].user_id, input.game_id, input.game_version_id, gameOrigin,
          new URL(apiBaseUrl).origin, ticketHash, LAUNCH_TICKET_TTL_SECONDS],
      );
      await client.query('COMMIT');
      return {
        session_id: inserted.rows[0].session_id as string, launch_ticket: ticket,
        game_origin: gameOrigin, api_base_url: apiBaseUrl,
        expires_at: new Date(inserted.rows[0].launch_ticket_expires_at).toISOString(),
      };
    } catch (error) {
      if (client) { try { await client.query('ROLLBACK'); } catch { /* preserve original */ } }
      if (error instanceof ForbiddenException || error instanceof NotFoundException || error instanceof ServiceUnavailableException) throw error;
      if ((error as { code?: string })?.code === '23505') throw new ConflictException('This player already has an active game session.');
      throw new ServiceUnavailableException('Could not create game session.');
    } finally { client?.release(); }
  }

  async exchangeLaunchTicket(sessionId: string, ticket: string, origin: string | undefined) {
    if (!UUID.test(sessionId) || !validateLaunchTicket(ticket)) throw new UnauthorizedException('Launch ticket is invalid or expired.');
    let client: PoolClient | undefined;
    try {
      client = await this.pool().connect();
      await client.query('BEGIN');
      const result = await client.query(
        \`SELECT ps.session_id, ps.game_origin, ps.api_audience, ps.status,
                ps.launch_ticket_hash, ps.launch_ticket_expires_at,
                g.status AS game_status, v.status AS version_status
           FROM public.play_sessions ps
           JOIN public.games g ON g.game_id = ps.game_id
           JOIN public.game_versions v ON v.game_version_id = ps.game_version_id
          WHERE ps.session_id = $1::uuid FOR UPDATE OF ps, g, v\`,
        [sessionId],
      );
      const session = result.rows[0];
      if (!session || session.status !== 'created' || session.launch_ticket_hash !== hashSecret(ticket) ||
          new Date(session.launch_ticket_expires_at).getTime() <= Date.now() || session.game_origin !== origin ||
          session.game_status !== 'published' || session.version_status !== 'published' ||
          session.api_audience !== new URL(this.apiBaseUrl()).origin) {
        throw new UnauthorizedException('Launch ticket is invalid, expired, or not valid for this origin.');
      }
      const eventToken = generateOpaqueToken();
      const updated = await client.query(
        \`UPDATE public.play_sessions
            SET status = 'launched', launch_ticket_consumed_at = now(), event_token_hash = $2,
                event_token_expires_at = now() + ($3::int * interval '1 second'),
                launched_at = now(), last_activity_at = now()
          WHERE session_id = $1::uuid AND status = 'created'
          RETURNING event_token_expires_at\`,
        [sessionId, hashSecret(eventToken), EVENT_CREDENTIAL_TTL_SECONDS],
      );
      if (!updated.rows[0]) throw new UnauthorizedException('Launch ticket has already been consumed.');
      await client.query('COMMIT');
      return { session_id: sessionId, event_token: eventToken, expires_at: new Date(updated.rows[0].event_token_expires_at).toISOString() };
    } catch (error) {
      if (client) { try { await client.query('ROLLBACK'); } catch { /* preserve original */ } }
      if (error instanceof UnauthorizedException || error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException('Could not exchange game launch ticket.');
    } finally { client?.release(); }
  }

  async recordEvent(sessionId: string, token: string, origin: string | undefined, input: unknown) {
    if (!UUID.test(sessionId) || !validateLaunchTicket(token)) throw new UnauthorizedException('Session event credential is invalid or expired.');
    let event: ValidatedGameEvent;
    try { event = validateEventPacket(input); }
    catch (error) { throw new ConflictException((error as Error).message); }
    const eventHash = hashSecret(canonicalJson(event));
    let client: PoolClient | undefined;
    try {
      client = await this.pool().connect();
      await client.query('BEGIN');
      const result = await client.query(
        \`SELECT session_id, status, game_origin, event_token_hash, event_token_expires_at,
                last_event_sequence, last_activity_at
           FROM public.play_sessions WHERE session_id = $1::uuid FOR UPDATE\`,
        [sessionId],
      );
      const session = result.rows[0];
      if (!session || session.event_token_hash !== hashSecret(token) ||
          new Date(session.event_token_expires_at).getTime() <= Date.now() || session.game_origin !== origin) {
        throw new UnauthorizedException('Session event credential is invalid, expired, or not valid for this origin.');
      }
      const duplicate = await client.query(
        \`SELECT event_id, sequence, payload_sha256, received_at FROM public.game_events
          WHERE session_id = $1::uuid AND event_id = $2::uuid\`,
        [sessionId, event.event_id],
      );
      if (duplicate.rows[0]) {
        if (duplicate.rows[0].payload_sha256 !== eventHash) throw new ConflictException('event_id has already been used with a different payload.');
        await client.query('COMMIT');
        return { event_id: event.event_id, accepted: true, duplicate: true,
          sequence: Number(duplicate.rows[0].sequence), received_at: new Date(duplicate.rows[0].received_at).toISOString() };
      }
      if (session.status !== 'launched') throw new ConflictException('Game session is no longer active.');
      const idleMs = Date.now() - new Date(session.last_activity_at).getTime();
      if (idleMs >= SESSION_IDLE_TIMEOUT_SECONDS * 1000) {
        await client.query(\`UPDATE public.play_sessions SET status = 'abandoned', abandoned_at = now()
          WHERE session_id = $1::uuid AND status = 'launched'\`, [sessionId]);
        throw new ConflictException('Game session expired after inactivity.');
      }
      const rate = await client.query(
        \`SELECT count(*)::int AS count FROM public.game_events
          WHERE session_id = $1::uuid AND received_at > now() - interval '1 minute'\`, [sessionId],
      );
      if (Number(rate.rows[0]?.count ?? 0) >= MAX_EVENTS_PER_MINUTE) throw new TooManyRequestsException('Game session event rate limit exceeded.');
      const expected = Number(session.last_event_sequence) + 1;
      if (event.sequence !== expected) throw new ConflictException(\`Expected event sequence \${expected}; received \${event.sequence}.\`);
      const inserted = await client.query(
        \`INSERT INTO public.game_events
           (session_id, event_id, sequence, event_type, payload, payload_sha256, occurred_at)
         VALUES ($1::uuid, $2::uuid, $3, $4, $5::jsonb, $6, $7::timestamptz)
         RETURNING received_at\`,
        [sessionId, event.event_id, event.sequence, event.event_type, JSON.stringify(event.payload), eventHash, event.occurred_at],
      );
      const terminal = event.event_type === 'game_completed';
      const completed = terminal && event.payload.result_code === 'completed';
      const abandoned = terminal && !completed;
      await client.query(
        \`UPDATE public.play_sessions
            SET last_event_sequence = $2, last_activity_at = now(),
                status = CASE WHEN $3 THEN 'completed' WHEN $4 THEN 'abandoned' ELSE status END,
                completed_at = CASE WHEN $3 THEN now() ELSE completed_at END,
                abandoned_at = CASE WHEN $4 THEN now() ELSE abandoned_at END
          WHERE session_id = $1::uuid\`,
        [sessionId, event.sequence, completed, abandoned],
      );
      await client.query('COMMIT');
      return { event_id: event.event_id, accepted: true, duplicate: false,
        sequence: event.sequence, received_at: new Date(inserted.rows[0].received_at).toISOString() };
    } catch (error) {
      if (client) { try { await client.query('ROLLBACK'); } catch { /* preserve original */ } }
      if (error instanceof UnauthorizedException || error instanceof ConflictException ||
          error instanceof TooManyRequestsException || error instanceof ServiceUnavailableException) throw error;
      if ((error as { code?: string })?.code === '23505') throw new ConflictException('Event ID or sequence has already been used.');
      throw new ServiceUnavailableException('Could not persist game event.');
    } finally { client?.release(); }
  }
}

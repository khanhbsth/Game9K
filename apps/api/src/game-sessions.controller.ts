import {
  Body, ConflictException, Controller, Header, Headers, Param, Post, Req,
  UnauthorizedException, UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { OidcAuthGuard, type AuthenticatedRequest } from './security/oidc-auth.guard.js';
import { GameSessionsService } from './game-sessions.service.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function bearer(value: string | undefined): string {
  const match = typeof value === 'string' ? /^Bearer ([A-Za-z0-9_-]{43})$/.exec(value) : null;
  if (!match) throw new UnauthorizedException('A valid bearer credential is required.');
  return match[1];
}

@Controller('game-sessions')
export class GameSessionsController {
  constructor(private readonly sessions: GameSessionsService) {}

  @Post()
  @UseGuards(OidcAuthGuard)
  @Header('Cache-Control', 'no-store')\n  create(@Req() request: Request & AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some((key) => !['game_id', 'game_version_id', 'game_origin'].includes(key)) ||
        typeof body.game_id !== 'string' || typeof body.game_version_id !== 'string' ||
        typeof body.game_origin !== 'string') {
      throw new ConflictException('game_id, game_version_id and game_origin are required.');
    }
    const subject = request.auth?.sub;
    if (typeof subject !== 'string' || !subject) throw new UnauthorizedException('Authenticated identity is missing.');
    return this.sessions.createSession(subject, {
      game_id: body.game_id, game_version_id: body.game_version_id, game_origin: body.game_origin,
    });
  }

  @Post(':sessionId/exchange')
  @Header('Cache-Control', 'no-store')\n  exchange(@Param('sessionId') sessionId: string,
    @Headers('authorization') authorization: string | undefined,
    @Headers('origin') origin: string | undefined) {
    if (!UUID.test(sessionId)) throw new UnauthorizedException('Session ID is invalid.');
    return this.sessions.exchangeLaunchTicket(sessionId, bearer(authorization), origin);
  }

  @Post(':sessionId/events')
  @Header('Cache-Control', 'no-store')\n  recordEvent(@Param('sessionId') sessionId: string,
    @Headers('authorization') authorization: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Body() body: unknown) {
    return this.sessions.recordEvent(sessionId, bearer(authorization), origin, body);
  }
}

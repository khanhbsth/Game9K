import { Controller, Get, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { OidcAuthGuard, type AuthenticatedRequest } from './security/oidc-auth.guard';

@Controller('me')
@UseGuards(OidcAuthGuard)
export class MeController {
  @Get()
  getCurrentUser(@Req() request: Request & AuthenticatedRequest) {
    const claims = request.auth;

    // Keep the runtime check as well as the TypeScript narrowing:
    // the controller must never assume an auth context exists.
    if (!claims?.sub) {
      throw new UnauthorizedException('Authenticated identity is missing.');
    }

    return {
      identity_subject: claims.sub,
      email: claims.email ?? null,
      display_name: claims.name ?? null,
    };
  }
}

import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { OidcAuthGuard, type AuthenticatedRequest } from './security/oidc-auth.guard';

@Controller('me')
@UseGuards(OidcAuthGuard)
export class MeController {
  @Get()
  getCurrentUser(@Req() request: Request & AuthenticatedRequest) {
    const claims = request.auth;
    return { identity_subject: claims.sub, email: claims.email ?? null, display_name: claims.name ?? null };
  }
}

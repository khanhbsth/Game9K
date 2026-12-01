import { Controller, Get, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { OidcAuthGuard, type AuthenticatedRequest } from './security/oidc-auth.guard';
import { UserProvisioningService } from './users/user-provisioning.service';

@Controller('me')
@UseGuards(OidcAuthGuard)
export class MeController {
  constructor(private readonly users: UserProvisioningService) {}

  @Get()
  async getCurrentUser(@Req() request: Request & AuthenticatedRequest) {
    const claims = request.auth;
    if (!claims?.sub) throw new UnauthorizedException('Authenticated identity is missing.');
    const user = await this.users.provisionOrSync(claims.sub, claims.email, claims.name);
    return {
      user_id: user.user_id,
      identity_subject: user.identity_subject,
      display_name: user.display_name,
      status: user.status,
    };
  }
}

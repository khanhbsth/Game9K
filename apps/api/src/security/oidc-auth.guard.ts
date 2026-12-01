import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request { auth?: JWTPayload & { email?: string; name?: string } }

@Injectable()
export class OidcAuthGuard implements CanActivate {
  private jwks?: ReturnType<typeof createRemoteJWKSet>;
  private readonly issuer = process.env.OIDC_ISSUER;
  private readonly audience = process.env.OIDC_AUDIENCE;
  private readonly jwksUrl = process.env.OIDC_JWKS_URL;

  canActivate = async (context: ExecutionContext): Promise<boolean> => {
    if (!this.issuer || !this.audience || !this.jwksUrl) {
      throw new UnauthorizedException('OIDC authentication is not configured.');
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new UnauthorizedException('Bearer token required.');
    try {
      this.jwks ??= createRemoteJWKSet(new URL(this.jwksUrl));
      const { payload } = await jwtVerify(header.slice(7), this.jwks, { issuer: this.issuer, audience: this.audience });
      if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('Missing subject claim');
      request.auth = payload as AuthenticatedRequest['auth'];
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }
  };
}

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
    if (!this.issuer?.trim() || !this.audience?.trim() || !this.jwksUrl?.trim()) {
      throw new UnauthorizedException('OIDC authentication is not configured.');
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ') || !header.slice(7).trim()) {
      throw new UnauthorizedException('Bearer token required.');
    }
    try {
      if (!this.jwks) {
        const jwksUrl = new URL(this.jwksUrl);
        const isLocalHttp = jwksUrl.protocol === 'http:' &&
          (jwksUrl.hostname === 'localhost' || jwksUrl.hostname === '127.0.0.1' || jwksUrl.hostname === '[::1]');
        if ((jwksUrl.protocol !== 'https:' && !isLocalHttp) ||
            jwksUrl.username || jwksUrl.password || jwksUrl.search || jwksUrl.hash) {
          throw new Error('OIDC JWKS URL must be HTTPS (localhost HTTP is allowed) and contain no credentials, query, or fragment.');
        }
        this.jwks = createRemoteJWKSet(jwksUrl);
      }
      const { payload } = await jwtVerify(header.slice(7), this.jwks, { issuer: this.issuer, audience: this.audience });
      if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('Missing subject claim');
      request.auth = payload as AuthenticatedRequest['auth'];
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }
  };
}

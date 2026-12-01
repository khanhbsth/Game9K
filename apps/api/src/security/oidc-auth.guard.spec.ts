import { UnauthorizedException } from '@nestjs/common';
import { OidcAuthGuard } from './oidc-auth.guard';

describe('OidcAuthGuard configuration and bearer validation', () => {
  const original = {
    issuer: process.env.OIDC_ISSUER,
    audience: process.env.OIDC_AUDIENCE,
    jwksUrl: process.env.OIDC_JWKS_URL,
  };

  afterEach(() => {
    if (original.issuer === undefined) delete process.env.OIDC_ISSUER;
    else process.env.OIDC_ISSUER = original.issuer;
    if (original.audience === undefined) delete process.env.OIDC_AUDIENCE;
    else process.env.OIDC_AUDIENCE = original.audience;
    if (original.jwksUrl === undefined) delete process.env.OIDC_JWKS_URL;
    else process.env.OIDC_JWKS_URL = original.jwksUrl;
  });

  function context(authorization?: string): any {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ headers: authorization ? { authorization } : {} }),
      }),
    };
  }

  it('fails closed when OIDC configuration is missing', async () => {
    delete process.env.OIDC_ISSUER;
    process.env.OIDC_AUDIENCE = 'game9k-api';
    process.env.OIDC_JWKS_URL = 'https://identity.example/.well-known/jwks.json';
    const guard = new OidcAuthGuard();
    await expect(guard.canActivate(context('Bearer token'))).rejects.toThrow(UnauthorizedException);
  });

  it('requires a non-empty bearer token', async () => {
    process.env.OIDC_ISSUER = 'https://identity.example/';
    process.env.OIDC_AUDIENCE = 'game9k-api';
    process.env.OIDC_JWKS_URL = 'https://identity.example/.well-known/jwks.json';
    const guard = new OidcAuthGuard();
    await expect(guard.canActivate(context())).rejects.toThrow(/Bearer token required/);
    await expect(guard.canActivate(context('Bearer   '))).rejects.toThrow(/Bearer token required/);
  });

  it('rejects remote JWKS endpoints that use plaintext HTTP before fetching keys', async () => {
    process.env.OIDC_ISSUER = 'https://identity.example/';
    process.env.OIDC_AUDIENCE = 'game9k-api';
    process.env.OIDC_JWKS_URL = 'http://identity.example/.well-known/jwks.json';
    const guard = new OidcAuthGuard();
    await expect(guard.canActivate(context('Bearer token'))).rejects.toThrow(/Invalid or expired/);
  });

  it('rejects JWKS URLs containing credentials or query parameters', async () => {
    process.env.OIDC_ISSUER = 'https://identity.example/';
    process.env.OIDC_AUDIENCE = 'game9k-api';
    process.env.OIDC_JWKS_URL = 'https://user:pass@identity.example/jwks?token=secret';
    const guard = new OidcAuthGuard();
    await expect(guard.canActivate(context('Bearer token'))).rejects.toThrow(/Invalid or expired/);
  });
});

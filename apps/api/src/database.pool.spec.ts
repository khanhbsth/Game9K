import { ServiceUnavailableException } from '@nestjs/common';
import { closeDatabasePool, getDatabasePool } from './database.pool.js';

describe('shared database pool', () => {
  const originalUrl = process.env.DATABASE_URL;
  const originalCa = process.env.DATABASE_SSL_CA;

  afterEach(async () => {
    await closeDatabasePool();
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
    if (originalCa === undefined) delete process.env.DATABASE_SSL_CA;
    else process.env.DATABASE_SSL_CA = originalCa;
  });

  it('fails closed when DATABASE_URL is absent', () => {
    delete process.env.DATABASE_URL;
    expect(() => getDatabasePool()).toThrow(ServiceUnavailableException);
  });

  it('fails closed when DATABASE_SSL_CA is absent', () => {
    process.env.DATABASE_URL = 'postgresql://game9k:test@127.0.0.1:6543/game9k';
    delete process.env.DATABASE_SSL_CA;
    expect(() => getDatabasePool()).toThrow(ServiceUnavailableException);
  });

  it('wraps a base64 certificate body as PEM and reuses one small TLS pool', () => {
    process.env.DATABASE_URL = 'postgresql://game9k:test@127.0.0.1:6543/game9k?sslmode=require&sslrootcert=ignored';
    process.env.DATABASE_SSL_CA = 'MIIB-test-certificate-body';

    const first = getDatabasePool();
    const second = getDatabasePool();

    expect(second).toBe(first);
    expect((first as any).options.max).toBe(1);
    expect((first as any).options.idleTimeoutMillis).toBe(5_000);
    expect((first as any).options.connectionTimeoutMillis).toBe(5_000);
    expect((first as any).options.ssl).toEqual({
      ca: '-----BEGIN CERTIFICATE-----\nMIIB-test-certificate-body\n-----END CERTIFICATE-----',
      rejectUnauthorized: true,
    });
    expect((first as any).options.sslmode).toBeUndefined();
  });

  it('preserves an already PEM-formatted CA bundle', () => {
    process.env.DATABASE_URL = 'postgresql://game9k:test@127.0.0.1:6543/game9k';
    const pem = '-----BEGIN CERTIFICATE-----\nMIIB-test\n-----END CERTIFICATE-----';
    process.env.DATABASE_SSL_CA = pem;

    const pool = getDatabasePool();
    expect((pool as any).options.ssl.ca).toBe(pem);
    expect((pool as any).options.ssl.rejectUnauthorized).toBe(true);
  });
});

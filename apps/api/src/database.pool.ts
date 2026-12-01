import { ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';

let sharedPool: Pool | undefined;

export function getDatabasePool(
  missingUrlMessage = 'Database connection is not configured.',
): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new ServiceUnavailableException(missingUrlMessage);

  const ca = process.env.DATABASE_SSL_CA;
  if (!ca) {
    throw new ServiceUnavailableException(
      'Database TLS CA certificate is not configured.',
    );
  }

  // The Supabase pooler uses a Supabase-issued certificate. Remove libpq SSL
  // query options so node-postgres uses the explicitly supplied trusted CA.
  const databaseUrl = new URL(connectionString);
  databaseUrl.searchParams.delete('sslmode');
  databaseUrl.searchParams.delete('sslrootcert');

  sharedPool ??= new Pool({
    connectionString: databaseUrl.toString(),
    max: 1,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
    keepAlive: true,
    ssl: { ca, rejectUnauthorized: true },
  });

  return sharedPool;
}

export async function closeDatabasePool(): Promise<void> {
  const pool = sharedPool;
  sharedPool = undefined;
  await pool?.end();
}

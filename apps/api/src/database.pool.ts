import { ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';

let sharedPool: Pool | undefined;

export function getDatabasePool(
  missingUrlMessage = 'Database connection is not configured.',
): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new ServiceUnavailableException(missingUrlMessage);

  sharedPool ??= new Pool({
    connectionString,
    max: 1,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
    keepAlive: true,
    ssl: { rejectUnauthorized: true },
  });

  return sharedPool;
}

export async function closeDatabasePool(): Promise<void> {
  const pool = sharedPool;
  sharedPool = undefined;
  await pool?.end();
}

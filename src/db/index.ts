import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const globalForDb = globalThis as unknown as {
  postgresClient: postgres.Sql | undefined;
};

/**
 * Returns a Drizzle ORM instance backed by a cached postgres-js connection pool.
 */
export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  const client =
    globalForDb.postgresClient ??
    postgres(connectionString, {
      prepare: false,
    });

  if (process.env.NODE_ENV !== 'production') {
    globalForDb.postgresClient = client;
  }

  return drizzle(client, { schema });
}

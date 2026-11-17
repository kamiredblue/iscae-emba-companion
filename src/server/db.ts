import { Pool, types, type PoolClient, type QueryResultRow } from "pg";

// SQL DATE is a calendar day, not a midnight instant in the server's timezone.
// Preserve YYYY-MM-DD so session dates never shift during JSON serialization.
types.setTypeParser(1082, (value: string) => value);

const globalDb = globalThis as unknown as { embaPool?: Pool };
export function db() {
  if (!process.env.DATABASE_URL)
    throw new Error(
      "DATABASE_URL manquante. Exécutez npm run setup:local ou configurez .env.local.",
    );
  const pool = (globalDb.embaPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    connectionTimeoutMillis: 5000,
  }));
  // Idle sockets can close when local PostgreSQL is restarted. pg removes the
  // failed client; keep that event from becoming an unhandled process error.
  if (pool.listenerCount("error") === 0) {
    pool.on("error", () => console.error("PostgreSQL idle connection closed"));
  }
  return pool;
}
export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  values: unknown[] = [],
) {
  return (await db().query<T>(sql, values)).rows;
}
export async function transaction<T>(
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

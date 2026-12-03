import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import type { Logger } from "pino";
import * as schema from "#/db/schema.ts";

export type Db = ReturnType<typeof createDb>;

/**
 * O acesso ao PostgreSQL. `db.$client.end()` fecha as conexões. Sem o logger,
 * a queda de uma conexão parada é ignorada: o pool a descarta e abre outra.
 */
export function createDb(url: string, logger?: Logger) {
  const pool = new pg.Pool({ connectionString: url, connectionTimeoutMillis: 5_000 });
  pool.on("error", (err) => logger?.warn({ err }, "conexão com o banco caiu"));
  return drizzle({ client: pool, schema });
}

/** Falha se o banco não responder. */
export async function pingDb(db: Db): Promise<void> {
  await db.execute(sql`select 1`);
}

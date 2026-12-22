import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import pg from "pg";
import { expect, inject, vi } from "vitest";
import { createDb, type Db } from "#/db/db.ts";

/**
 * Um banco novo, já migrado, no Postgres do Testcontainers: uma cópia do banco
 * modelo que o global setup prepara. Quem chama fecha com `closeDb`.
 */
export async function createTestDatabase(): Promise<Db> {
  const templateUrl = inject("postgresTemplateUrl");
  const template = new URL(templateUrl).pathname.slice(1);
  const name = `teste_${randomUUID().replaceAll("-", "")}`;

  const admin = new pg.Client({ connectionString: withDatabase(templateUrl, "postgres") });
  await admin.connect();
  try {
    await admin.query(`create database "${name}" template "${template}"`);
  } finally {
    await admin.end();
  }

  return createDb(withDatabase(templateUrl, name));
}

function withDatabase(url: string, database: string): string {
  const result = new URL(url);
  result.pathname = `/${database}`;
  return result.toString();
}

/** Espera até um pedido ficar parado numa trava do banco, atrás de uma transação aberta pelo teste. */
export async function esperarTrava(db: Db): Promise<void> {
  await vi.waitFor(async () => {
    const { rows } = await db.execute(
      sql`select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'`,
    );
    expect(rows).toHaveLength(1);
  });
}

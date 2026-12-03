import { randomUUID } from "node:crypto";
import pg from "pg";
import { inject } from "vitest";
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

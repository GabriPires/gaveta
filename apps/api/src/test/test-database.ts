import { randomUUID } from "node:crypto";
import pg from "pg";
import { inject } from "vitest";
import { createDb, type Db } from "#/db/db.ts";

/**
 * Um banco novo, já migrado, no Postgres do Testcontainers: uma cópia do banco
 * modelo que o global setup prepara. Quem chama fecha o pool com `db.$client.end()`.
 */
export async function createTestDatabase(): Promise<Db> {
  const templateUrl = inject("postgresTemplateUrl");
  const template = new URL(templateUrl).pathname.slice(1);
  const nome = `teste_${randomUUID().replaceAll("-", "")}`;

  const admin = new pg.Client({ connectionString: comBanco(templateUrl, "postgres") });
  await admin.connect();
  try {
    await admin.query(`create database "${nome}" template "${template}"`);
  } finally {
    await admin.end();
  }

  return createDb(comBanco(templateUrl, nome));
}

function comBanco(url: string, banco: string): string {
  const resultado = new URL(url);
  resultado.pathname = `/${banco}`;
  return resultado.toString();
}

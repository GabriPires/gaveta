import { pino } from "pino";
import { createApp } from "#/app.ts";
import { closeDb, type Db, pingDb } from "#/db/db.ts";
import { createRelogioFixo, type RelogioFixo } from "#/tempo/relogio-fixo.ts";
import { createTestDatabase } from "#/test/test-database.ts";

export interface TestAppOptions {
  /** Por padrão, um banco novo do Testcontainers. O app de teste fecha o banco que recebe. */
  db?: Db;
  /** Por padrão, parado em 2026-03-10T12:00:00Z. */
  relogio?: RelogioFixo;
  /** O web compilado, servido em `/`. Por padrão, nenhum. */
  webDir?: string;
}

/**
 * O app montado por `createApp`, como em produção, com os adaptadores de teste.
 * Use com `await using`, ou chame `close()` no fim.
 */
export async function createTestApp(options: TestAppOptions = {}) {
  const db = options.db ?? (await createTestDatabase());
  const relogio = options.relogio ?? createRelogioFixo("2026-03-10T12:00:00Z");
  const app = createApp({
    checkDatabase: () => pingDb(db),
    relogio,
    logger: pino({ level: "silent" }),
    webDir: options.webDir,
  });
  const close = async () => {
    await app.close();
    await closeDb(db);
  };
  try {
    await app.ready();
  } catch (error) {
    await close();
    throw error;
  }

  return { app, db, relogio, close, [Symbol.asyncDispose]: close };
}

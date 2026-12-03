import { pino } from "pino";
import { createApp } from "#/app.ts";
import { closeDb, createDb, pingDb } from "#/db/db.ts";
import { loadEnvOrExit } from "#/env.ts";
import { relogioDoSistema } from "#/tempo/relogio.ts";

const env = loadEnvOrExit(process.env);
const logger = pino({ level: env.LOG_LEVEL });
const db = createDb(env.DATABASE_URL, logger);
const app = createApp({
  checkDatabase: () => pingDb(db),
  relogio: relogioDoSistema,
  logger,
  webDir: env.WEB_DIR,
});

async function shutdown(signal: NodeJS.Signals) {
  logger.info({ signal }, "encerrando");
  await app.close();
  await closeDb(db);
  process.exit(0);
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

await app.listen({ host: env.HOST, port: env.PORT });

import { pino } from "pino";
import { createApp } from "#/app.ts";
import { createDb } from "#/db/db.ts";
import { loadEnvOrExit } from "#/env.ts";
import { relogioDoSistema } from "#/tempo/relogio.ts";

const env = loadEnvOrExit(process.env);
const logger = pino({ level: env.LOG_LEVEL });
const db = createDb(env.DATABASE_URL, logger);
const app = createApp({ db, relogio: relogioDoSistema, logger });

async function encerrar(sinal: NodeJS.Signals) {
  logger.info({ sinal }, "encerrando");
  await app.close();
  await db.$client.end();
  process.exit(0);
}
process.once("SIGINT", encerrar);
process.once("SIGTERM", encerrar);

await app.listen({ host: env.HOST, port: env.PORT });

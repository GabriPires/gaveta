import { pino } from "pino";
import { createApp } from "#/app.ts";
import { closeDb, createDb, pingDb } from "#/db/db.ts";
import { createEnvioDeEmailSmtp } from "#/email/envio-de-email-smtp.ts";
import { loadEnvOrExit } from "#/env.ts";
import { createAuth } from "#/modules/acesso/auth.ts";
import { createListaDePermitidosDrizzle } from "#/modules/acesso/repository/lista-de-permitidos-drizzle.ts";
import { makeAutorizarCadastro } from "#/modules/acesso/use-cases/autorizar-cadastro.ts";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { createConvitesDrizzle } from "#/modules/casas/repository/convites-drizzle.ts";
import { createComprasDrizzle } from "#/modules/compras/repository/compras-drizzle.ts";
import { relogioDoSistema } from "#/tempo/relogio.ts";

const env = loadEnvOrExit(process.env);
const logger = pino({ level: env.LOG_LEVEL });
const db = createDb(env.DATABASE_URL, logger);
const envioDeEmail = createEnvioDeEmailSmtp({ url: env.SMTP_URL, remetente: env.EMAIL_FROM });
const casas = createCasasDrizzle(db);
const convites = createConvitesDrizzle(db);
const auth = createAuth({
  db,
  baseUrl: env.BASE_URL,
  secret: env.BETTER_AUTH_SECRET,
  envioDeEmail,
  autorizarCadastro: makeAutorizarCadastro({
    listaDePermitidos: createListaDePermitidosDrizzle(db),
    convites,
    relogio: relogioDoSistema,
  }),
  casas,
  logger,
});
const app = createApp({
  checkDatabase: () => pingDb(db),
  relogio: relogioDoSistema,
  logger,
  envioDeEmail,
  baseUrl: env.BASE_URL,
  auth,
  casas,
  convites,
  comodos: createComodosDrizzle(db),
  bens: createBensDrizzle(db),
  compras: createComprasDrizzle(db),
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

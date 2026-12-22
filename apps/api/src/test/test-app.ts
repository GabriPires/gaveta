import { type Logger, pino } from "pino";
import { createApp } from "#/app.ts";
import { closeDb, type Db, pingDb } from "#/db/db.ts";
import {
  createEnvioDeEmailEmMemoria,
  type EnvioDeEmailEmMemoria,
} from "#/email/envio-de-email-em-memoria.ts";
import { createAuth } from "#/modules/acesso/auth.ts";
import { createListaDePermitidosDrizzle } from "#/modules/acesso/repository/lista-de-permitidos-drizzle.ts";
import { makeAutorizarCadastro } from "#/modules/acesso/use-cases/autorizar-cadastro.ts";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { createConvitesDrizzle } from "#/modules/casas/repository/convites-drizzle.ts";
import { createComprasDrizzle } from "#/modules/compras/repository/compras-drizzle.ts";
import { createRelogioFixo, type RelogioFixo } from "#/tempo/relogio-fixo.ts";
import { createTestDatabase } from "#/test/test-database.ts";

export interface TestAppOptions {
  /** Por padrão, um banco novo do Testcontainers. O app de teste fecha o banco que recebe. */
  db?: Db;
  /** Por padrão, parado em 2026-03-10T12:00:00Z. */
  relogio?: RelogioFixo;
  /** O web compilado, servido em `/`. Por padrão, nenhum. */
  webDir?: string;
  /** O BASE_URL. Por padrão, `http://gaveta.test`, como na rede de casa (sem https). */
  baseUrl?: string;
  /** Por padrão, nenhum log. */
  logger?: Logger;
  /** Por padrão, guarda os e-mails em memória e nunca falha. */
  envioDeEmail?: EnvioDeEmailEmMemoria;
}

/**
 * O app montado por `createApp`, como em produção, com os adaptadores de teste:
 * o Relógio fixo e os e-mails guardados em memória. As regras do Gaveta, como a
 * validade do Convite, seguem o Relógio; o Better Auth segue a hora do sistema
 * (ADR 0008). Use com `await using`, ou
 * chame `close()` no fim.
 */
export async function createTestApp(options: TestAppOptions = {}) {
  const db = options.db ?? (await createTestDatabase());
  const relogio = options.relogio ?? createRelogioFixo("2026-03-10T12:00:00Z");
  const baseUrl = options.baseUrl ?? "http://gaveta.test";
  const logger = options.logger ?? pino({ level: "silent" });
  const envioDeEmail = options.envioDeEmail ?? createEnvioDeEmailEmMemoria();
  const listaDePermitidos = createListaDePermitidosDrizzle(db);
  const casas = createCasasDrizzle(db);
  const convites = createConvitesDrizzle(db);
  const auth = createAuth({
    db,
    baseUrl,
    secret: "segredo-dos-testes-com-32-caracteres-ou-mais",
    envioDeEmail,
    autorizarCadastro: makeAutorizarCadastro({ listaDePermitidos, convites, relogio }),
    casas,
    logger,
  });
  const app = createApp({
    checkDatabase: () => pingDb(db),
    relogio,
    logger,
    envioDeEmail,
    baseUrl,
    auth,
    casas,
    convites,
    comodos: createComodosDrizzle(db),
    bens: createBensDrizzle(db),
    compras: createComprasDrizzle(db),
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

  return {
    app,
    db,
    relogio,
    baseUrl,
    envioDeEmail,
    listaDePermitidos,
    close,
    [Symbol.asyncDispose]: close,
  };
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;

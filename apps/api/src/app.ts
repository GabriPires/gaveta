import Fastify, { type FastifyBaseLogger } from "fastify";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import { saudeRoutes } from "#/http/saude-routes.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/**
 * Tudo o que a API recebe de fora. Produção e testes montam o app por aqui, com
 * adaptadores diferentes. O Drizzle não entra: ele fica nos adaptadores de
 * persistência (ADR 0005), e quem monta o app entrega o que é feito com ele.
 */
export interface Deps {
  /** Falha se o banco não responder. */
  checkDatabase: () => Promise<void>;
  relogio: Relogio;
  logger: FastifyBaseLogger;
}

export function createApp(deps: Deps) {
  const app = Fastify({ loggerInstance: deps.logger });

  // Entrada e saída das rotas validadas pelos schemas Zod de @gaveta/shared (ADR 0006).
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(saudeRoutes(deps), { prefix: "/api" });

  return app;
}

export type App = ReturnType<typeof createApp>;

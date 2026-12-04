import Fastify, { type FastifyBaseLogger } from "fastify";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import { saudeRoutes } from "#/http/saude-routes.ts";
import { spaRoutes } from "#/http/spa-routes.ts";
import type { Auth } from "#/modules/acesso/auth.ts";
import { authRoutes } from "#/modules/acesso/http/auth-routes.ts";
import { requireUsuario } from "#/modules/acesso/http/require-usuario.ts";
import { casaRoutes, casasRoutes } from "#/modules/casas/http/casas-routes.ts";
import { requireMembro } from "#/modules/casas/http/require-membro.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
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
  /** O Better Auth (ADR 0008), já montado sobre o banco e o Envio de e-mail. */
  auth: Auth;
  casas: CasasRepository;
  /**
   * O web compilado, servido em `/`. Sem ele, a API serve só `/api`: no
   * desenvolvimento, quem serve o web é o Vite.
   */
  webDir?: string;
}

/** A API fica em /api, e o web em / (ADR 0006). */
const apiPrefix = "/api";

export function createApp(deps: Deps) {
  const app = Fastify({
    loggerInstance: deps.logger,
    // Na instância de uso, o proxy do Coolify fica na frente da API: confia só
    // nele (um salto), e o IP do cliente é o último que ele põe no X-Forwarded-For.
    trustProxy: (_address, hop) => hop < 1,
  });

  // Entrada e saída das rotas validadas pelos schemas Zod de @gaveta/shared (ADR 0006).
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(saudeRoutes(deps), { prefix: apiPrefix });
  app.register(authRoutes(deps), { prefix: apiPrefix });
  // Daqui para baixo, tudo exige sessão.
  app.register(
    async (api) => {
      requireUsuario(api, deps.auth);
      api.register(casasRoutes(deps));
      // O que é de uma Casa fica sob /casas/:casaId, só para os Membros dela (ADR 0007).
      // As rotas dos registros de cada módulo entram aqui.
      api.register(
        async (casa) => {
          requireMembro(casa, deps.casas);
          casa.register(casaRoutes(deps));
        },
        { prefix: "/casas/:casaId" },
      );
    },
    { prefix: apiPrefix },
  );
  if (deps.webDir) app.register(spaRoutes({ webDir: deps.webDir, apiPrefix }));

  return app;
}

export type App = ReturnType<typeof createApp>;

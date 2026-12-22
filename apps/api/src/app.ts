import Fastify, { type FastifyBaseLogger, type FastifyRequest } from "fastify";
import { serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";
import type { EnvioDeEmail } from "#/email/envio-de-email.ts";
import { requisicaoNosLogs } from "#/http/requisicao-nos-logs.ts";
import { saudeRoutes } from "#/http/saude-routes.ts";
import { spaRoutes } from "#/http/spa-routes.ts";
import type { Auth } from "#/modules/acesso/auth.ts";
import { authRoutes } from "#/modules/acesso/http/auth-routes.ts";
import { exclusaoDoAcessoRoutes } from "#/modules/acesso/http/exclusao-do-acesso-routes.ts";
import { requireUsuario } from "#/modules/acesso/http/require-usuario.ts";
import { bensRoutes } from "#/modules/bens/http/bens-routes.ts";
import type { BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import { casaRoutes, casasRoutes } from "#/modules/casas/http/casas-routes.ts";
import { comodosRoutes } from "#/modules/casas/http/comodos-routes.ts";
import { convitesRoutes } from "#/modules/casas/http/convites-routes.ts";
import {
  aceiteDoConviteRoutes,
  linkDoConviteRoutes,
} from "#/modules/casas/http/link-do-convite-routes.ts";
import { membrosRoutes } from "#/modules/casas/http/membros-routes.ts";
import { requireMembro } from "#/modules/casas/http/require-membro.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";
import type { ConvitesRepository } from "#/modules/casas/repository/convites-repository.ts";
import { comprasRoutes } from "#/modules/compras/http/compras-routes.ts";
import type { ComprasRepository } from "#/modules/compras/repository/compras-repository.ts";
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
  envioDeEmail: EnvioDeEmail;
  /** O endereço que se abre no navegador (BASE_URL), de onde saem os links dos e-mails. */
  baseUrl: string;
  /** O Better Auth (ADR 0008), já montado sobre o banco e o Envio de e-mail. */
  auth: Auth;
  casas: CasasRepository;
  convites: ConvitesRepository;
  comodos: ComodosRepository;
  bens: BensRepository;
  compras: ComprasRepository;
  /**
   * O web compilado, servido em `/`. Sem ele, a API serve só `/api`: no
   * desenvolvimento, quem serve o web é o Vite.
   */
  webDir?: string;
}

/** A API fica em /api, e o web em / (ADR 0006). */
const apiPrefix = "/api";

/** A requisição nos logs, sem a query, que leva os tokens dos links dos e-mails. */
function requisicaoSemQuery(request: FastifyRequest) {
  return requisicaoNosLogs(request, request.url.split("?")[0]);
}

export function createApp(deps: Deps) {
  const app = Fastify({
    loggerInstance: deps.logger,
    // Na instância de uso, o proxy do Coolify fica na frente da API: confia só
    // nele (um salto), e o IP do cliente é o último que ele põe no X-Forwarded-For.
    trustProxy: (_address, hop) => hop < 1,
    // Vale para toda requisição, até as telas do SPA; uma rota pode trocar o serializador.
    childLoggerFactory: (logger, bindings, options) =>
      logger.child(bindings, {
        ...options,
        serializers: { req: requisicaoSemQuery, ...options.serializers },
      }),
  });

  // Entrada e saída das rotas validadas pelos schemas Zod de @gaveta/shared (ADR 0006).
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(saudeRoutes(deps), { prefix: apiPrefix });
  app.register(authRoutes(deps), { prefix: apiPrefix });
  // O link do Convite abre sem sessão: quem ainda não tem acesso o vê antes de criar um.
  app.register(linkDoConviteRoutes(deps), { prefix: apiPrefix });
  // Daqui para baixo, tudo exige sessão.
  app.register(
    async (api) => {
      requireUsuario(api, deps.auth);
      api.register(exclusaoDoAcessoRoutes(deps));
      api.register(casasRoutes(deps));
      api.register(aceiteDoConviteRoutes(deps));
      // O que é de uma Casa fica sob /casas/:casaId, só para os Membros dela (ADR 0007).
      // As rotas dos registros de cada módulo entram aqui.
      api.register(
        async (casa) => {
          requireMembro(casa, deps.casas);
          casa.register(casaRoutes(deps));
          casa.register(membrosRoutes(deps));
          casa.register(convitesRoutes(deps));
          casa.register(comodosRoutes(deps));
          casa.register(bensRoutes(deps));
          casa.register(comprasRoutes(deps));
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

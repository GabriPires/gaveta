import { respostaExclusaoDoAcessoSchema } from "@gaveta/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { makePreverSaidaDasCasas } from "#/modules/casas/use-cases/prever-saida-das-casas.ts";

/**
 * O que a exclusão do acesso faria com cada Casa do Usuário da sessão, para a
 * tela pedir as confirmações antes. Quem exclui é o endpoint do Better Auth
 * (`exclusaoDoAcesso`). Vai atrás de `requireUsuario`.
 */
export function exclusaoDoAcessoRoutes(deps: { casas: CasasRepository }): FastifyPluginAsyncZod {
  const preverSaidaDasCasas = makePreverSaidaDasCasas(deps);

  return async (app) => {
    app.get(
      "/acesso/exclusao",
      { schema: { response: { 200: respostaExclusaoDoAcessoSchema } } },
      async (request) => ({ casas: await preverSaidaDasCasas(request.usuario.id) }),
    );
  };
}

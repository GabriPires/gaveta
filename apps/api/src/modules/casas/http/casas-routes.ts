import { type Casa, casaSchema, novaCasaSchema, respostaCasasSchema } from "@gaveta/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { hojeDaCasa } from "#/modules/casas/hoje-da-casa.ts";
import type { CasaDoMembro, CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { makeCriarCasa } from "#/modules/casas/use-cases/criar-casa.ts";
import { makeListarCasas } from "#/modules/casas/use-cases/listar-casas.ts";
import type { Relogio } from "#/tempo/relogio.ts";

interface CasasRoutesDeps {
  casas: CasasRepository;
  relogio: Relogio;
}

/** A Casa como a API responde, com o "hoje" dela. */
function casaParaResposta(casa: CasaDoMembro, relogio: Relogio): Casa {
  return { ...casa, hoje: hojeDaCasa(relogio, casa).toString() };
}

/** As Casas do Usuário da sessão: listar e criar. Vão atrás de `requireUsuario`. */
export function casasRoutes({ casas, relogio }: CasasRoutesDeps): FastifyPluginAsyncZod {
  const listarCasas = makeListarCasas({ casas });
  const criarCasa = makeCriarCasa({ casas, relogio });

  return async (app) => {
    app.get("/casas", { schema: { response: { 200: respostaCasasSchema } } }, async (request) => {
      const { casas: doUsuario, ultimaCasaId } = await listarCasas(request.usuario.id);
      return {
        casas: doUsuario.map(({ id, nome, papel }) => ({ id, nome, papel })),
        ultimaCasaId,
      };
    });

    app.post(
      "/casas",
      { schema: { body: novaCasaSchema, response: { 201: casaSchema } } },
      async (request, reply) => {
        const casa = await criarCasa({ nome: request.body.nome, usuarioId: request.usuario.id });
        return reply.code(201).send(casaParaResposta(casa, relogio));
      },
    );
  };
}

/** A Casa de `:casaId`. Vão atrás de `requireMembro`, que já deixou a Casa em `request.casa`. */
export function casaRoutes({ casas, relogio }: CasasRoutesDeps): FastifyPluginAsyncZod {
  return async (app) => {
    app.get("/", { schema: { response: { 200: casaSchema } } }, async (request) =>
      casaParaResposta(request.casa, relogio),
    );

    // O web chama ao abrir a Casa, para o Gaveta voltar a abrir nela.
    app.put("/uso", async (request, reply) => {
      await casas.forCasa(request.casa.id).usar(request.usuario.id);
      return reply.code(204).send();
    });
  };
}

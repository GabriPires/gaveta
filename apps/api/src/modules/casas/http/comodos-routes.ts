import {
  codigosDosComodos,
  comodoSchema,
  nomeDoComodoSchema,
  paramsDoComodoSchema,
  respostaComodosSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyReply } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";
import { makeListarComodos } from "#/modules/casas/use-cases/listar-comodos.ts";

function repetido(reply: FastifyReply) {
  return reply.code(409).send({
    code: codigosDosComodos.comodoRepetido,
    message: "A Casa já tem um Cômodo com este nome.",
  });
}

function naoEncontrado(reply: FastifyReply) {
  return reply.code(404).send({
    code: codigosDosComodos.comodoNaoEncontrado,
    message: "Cômodo não encontrado.",
  });
}

/** O id do Cômodo da rota, ou `null` quando ele nem é um UUID: nenhum Cômodo o teria. */
function idDoComodo(params: unknown): string | null {
  const resultado = paramsDoComodoSchema.safeParse(params);
  return resultado.success ? resultado.data.comodoId : null;
}

/**
 * Os Cômodos da Casa de `:casaId`: listar, criar, renomear e remover. Qualquer
 * Membro monta a lista. Vão atrás de `requireMembro`.
 */
export function comodosRoutes({ comodos }: { comodos: ComodosRepository }): FastifyPluginAsyncZod {
  const listarComodos = makeListarComodos({ comodos });

  return async (app) => {
    app.get(
      "/comodos",
      { schema: { response: { 200: respostaComodosSchema } } },
      async (request) => ({ comodos: await listarComodos(request.casa.id) }),
    );

    app.post(
      "/comodos",
      {
        schema: {
          body: nomeDoComodoSchema,
          response: { 201: comodoSchema, 409: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const comodo = await comodos.forCasa(request.casa.id).criar(request.body.nome);
        if (comodo === "comodo-repetido") return repetido(reply);
        return reply.code(201).send(comodo);
      },
    );

    app.put(
      "/comodos/:comodoId",
      {
        schema: {
          body: nomeDoComodoSchema,
          response: { 200: comodoSchema, 404: respostaDeErroSchema, 409: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const comodoId = idDoComodo(request.params);
        const comodo =
          comodoId &&
          (await comodos.forCasa(request.casa.id).renomear(comodoId, request.body.nome));
        if (!comodo) return naoEncontrado(reply);
        if (comodo === "comodo-repetido") return repetido(reply);
        return comodo;
      },
    );

    // Os Bens do Cômodo removido ficam sem Cômodo.
    app.delete("/comodos/:comodoId", async (request, reply) => {
      const comodoId = idDoComodo(request.params);
      const removido =
        comodoId !== null && (await comodos.forCasa(request.casa.id).remover(comodoId));
      if (!removido) return naoEncontrado(reply);
      return reply.code(204).send();
    });
  };
}

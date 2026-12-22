import {
  type Bem,
  bemSchema,
  codigosDosBens,
  codigosDosComodos,
  dadosDoBemSchema,
  filtroDosBensSchema,
  paramsDoBemSchema,
  respostaBensSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyReply } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { autoriaParaResposta } from "#/autoria/autoria.ts";
import type {
  Bem as BemGuardado,
  BensRepository,
} from "#/modules/bens/repository/bens-repository.ts";
import { makeCadastrarBem } from "#/modules/bens/use-cases/cadastrar-bem.ts";
import { makeEditarBem } from "#/modules/bens/use-cases/editar-bem.ts";
import { makeListarBens } from "#/modules/bens/use-cases/listar-bens.ts";
import type { Relogio } from "#/tempo/relogio.ts";

interface BensRoutesDeps {
  bens: BensRepository;
  relogio: Relogio;
}

function bemParaResposta({ autoria, ...bem }: BemGuardado): Bem {
  return { ...bem, autoria: autoriaParaResposta(autoria) };
}

function naoEncontrado(reply: FastifyReply) {
  return reply.code(404).send({
    code: codigosDosBens.bemNaoEncontrado,
    message: "Bem não encontrado.",
  });
}

/** A única recusa do Bem: o Cômodo escolhido não é desta Casa. */
function recusarComodo(reply: FastifyReply) {
  return reply.code(422).send({
    code: codigosDosComodos.comodoNaoEncontrado,
    message: "O Cômodo escolhido não existe mais nesta Casa.",
  });
}

/** O id do Bem da rota, ou `null` quando ele nem é um UUID: nenhum Bem o teria. */
function idDoBem(params: unknown): string | null {
  const resultado = paramsDoBemSchema.safeParse(params);
  return resultado.success ? resultado.data.bemId : null;
}

/**
 * Os Bens da Casa de `:casaId`: listar com filtro, ver, cadastrar sem Compra,
 * editar e excluir. Qualquer Membro. Vão atrás de `requireMembro`.
 */
export function bensRoutes(deps: BensRoutesDeps): FastifyPluginAsyncZod {
  const listarBens = makeListarBens(deps);
  const cadastrarBem = makeCadastrarBem(deps);
  const editarBem = makeEditarBem(deps);

  return async (app) => {
    app.get(
      "/bens",
      { schema: { querystring: filtroDosBensSchema, response: { 200: respostaBensSchema } } },
      async (request) => {
        const bens = await listarBens(request.casa.id, request.query);
        return { bens: bens.map(bemParaResposta) };
      },
    );

    app.post(
      "/bens",
      {
        schema: {
          body: dadosDoBemSchema,
          response: { 201: bemSchema, 422: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const bem = await cadastrarBem({
          casaId: request.casa.id,
          autor: request.usuario,
          dados: request.body,
        });
        if (typeof bem === "string") return recusarComodo(reply);
        return reply.code(201).send(bemParaResposta(bem));
      },
    );

    app.get(
      "/bens/:bemId",
      { schema: { response: { 200: bemSchema, 404: respostaDeErroSchema } } },
      async (request, reply) => {
        const bemId = idDoBem(request.params);
        const bem = bemId && (await deps.bens.forCasa(request.casa.id).porId(bemId));
        if (!bem) return naoEncontrado(reply);
        return bemParaResposta(bem);
      },
    );

    app.put(
      "/bens/:bemId",
      {
        schema: {
          body: dadosDoBemSchema,
          response: { 200: bemSchema, 404: respostaDeErroSchema, 422: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const bemId = idDoBem(request.params);
        const bem =
          bemId &&
          (await editarBem({
            casaId: request.casa.id,
            bemId,
            autor: request.usuario,
            dados: request.body,
          }));
        if (!bem) return naoEncontrado(reply);
        if (typeof bem === "string") return recusarComodo(reply);
        return bemParaResposta(bem);
      },
    );

    app.delete("/bens/:bemId", async (request, reply) => {
      const bemId = idDoBem(request.params);
      const fim = bemId
        ? await deps.bens.forCasa(request.casa.id).excluir(bemId)
        : "nao-encontrado";
      if (fim === "nao-encontrado") return naoEncontrado(reply);
      if (fim === "ultimo-da-compra") {
        return reply.code(409).send({
          code: codigosDosBens.ultimoBemDaCompra,
          message: "Este é o único Bem da Compra. Para tirá-lo, exclua a Compra.",
        });
      }
      return reply.code(204).send();
    });
  };
}

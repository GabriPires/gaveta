import {
  type Compra,
  codigosDasCompras,
  codigosDosBens,
  codigosDosComodos,
  compraSchema,
  compraSemBem,
  edicaoDaCompraSchema,
  exclusaoDaCompraSchema,
  novaCompraSchema,
  paramsDaCompraSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyReply } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { autoriaParaResposta } from "#/autoria/autoria.ts";
import type {
  Compra as CompraGuardada,
  ComprasRepository,
  RecusaDaEdicao,
} from "#/modules/compras/repository/compras-repository.ts";
import { makeCadastrarCompra } from "#/modules/compras/use-cases/cadastrar-compra.ts";
import { makeEditarCompra } from "#/modules/compras/use-cases/editar-compra.ts";
import type { Relogio } from "#/tempo/relogio.ts";
import { porNome } from "#/texto/por-nome.ts";

interface ComprasRoutesDeps {
  compras: ComprasRepository;
  relogio: Relogio;
}

/** A Compra como a API responde, com os Bens pelo nome. */
function compraParaResposta({ autoria, bens, ...compra }: CompraGuardada): Compra {
  return {
    ...compra,
    bens: bens
      .toSorted((a, b) => porNome.compare(a.nome, b.nome))
      .map((bem) => ({ ...bem, autoria: autoriaParaResposta(bem.autoria) })),
    autoria: autoriaParaResposta(autoria),
  };
}

function naoEncontrada(reply: FastifyReply) {
  return reply.code(404).send({
    code: codigosDasCompras.compraNaoEncontrada,
    message: "Compra não encontrada.",
  });
}

const recusas = {
  "comodo-nao-encontrado": {
    code: codigosDosComodos.comodoNaoEncontrado,
    message: "O Cômodo escolhido não existe mais nesta Casa.",
  },
  "bem-nao-encontrado": {
    code: codigosDosBens.bemNaoEncontrado,
    message: "Um dos Bens não está mais nesta Compra.",
  },
  "compra-sem-bem": { code: codigosDasCompras.compraSemBem, message: compraSemBem },
} as const satisfies Record<RecusaDaEdicao, unknown>;

/** O id da Compra da rota, ou `null` quando ele nem é um UUID: nenhuma Compra o teria. */
function idDaCompra(params: unknown): string | null {
  const resultado = paramsDaCompraSchema.safeParse(params);
  return resultado.success ? resultado.data.compraId : null;
}

/**
 * As Compras da Casa de `:casaId`, cada uma com os Bens que vieram nela:
 * cadastrar, ver, editar e excluir. Qualquer Membro. Vão atrás de `requireMembro`.
 */
export function comprasRoutes(deps: ComprasRoutesDeps): FastifyPluginAsyncZod {
  const cadastrarCompra = makeCadastrarCompra(deps);
  const editarCompra = makeEditarCompra(deps);

  return async (app) => {
    app.post(
      "/compras",
      {
        schema: {
          body: novaCompraSchema,
          response: { 201: compraSchema, 422: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const compra = await cadastrarCompra({
          casaId: request.casa.id,
          autor: request.usuario,
          nova: request.body,
        });
        if (typeof compra === "string") return reply.code(422).send(recusas[compra]);
        return reply.code(201).send(compraParaResposta(compra));
      },
    );

    app.get(
      "/compras/:compraId",
      { schema: { response: { 200: compraSchema, 404: respostaDeErroSchema } } },
      async (request, reply) => {
        const compraId = idDaCompra(request.params);
        const compra = compraId && (await deps.compras.forCasa(request.casa.id).porId(compraId));
        if (!compra) return naoEncontrada(reply);
        return compraParaResposta(compra);
      },
    );

    app.put(
      "/compras/:compraId",
      {
        schema: {
          body: edicaoDaCompraSchema,
          response: { 200: compraSchema, 404: respostaDeErroSchema, 422: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const compraId = idDaCompra(request.params);
        const compra =
          compraId &&
          (await editarCompra({
            casaId: request.casa.id,
            compraId,
            autor: request.usuario,
            edicao: request.body,
          }));
        if (!compra) return naoEncontrada(reply);
        if (typeof compra === "string") return reply.code(422).send(recusas[compra]);
        return compraParaResposta(compra);
      },
    );

    app.delete(
      "/compras/:compraId",
      { schema: { body: exclusaoDaCompraSchema } },
      async (request, reply) => {
        const compraId = idDaCompra(request.params);
        const fim = compraId
          ? await deps.compras
              .forCasa(request.casa.id)
              .excluir(compraId, request.body.bensConfirmados)
          : "nao-encontrada";
        if (fim === "nao-encontrada") return naoEncontrada(reply);
        if (fim === "bens-por-confirmar") {
          return reply.code(409).send({
            code: codigosDasCompras.bensPorConfirmar,
            message: "A Compra tem um Bem que a confirmação não listou.",
          });
        }
        return reply.code(204).send();
      },
    );
  };
}

import {
  type Casa,
  casaSchema,
  codigosDasCasas,
  dadosDaCasaSchema,
  exclusaoDaCasaSchema,
  novaCasaSchema,
  respostaCasasSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { hojeDaCasa } from "#/modules/casas/hoje-da-casa.ts";
import { casaNaoEncontrada } from "#/modules/casas/http/casa-nao-encontrada.ts";
import { requireAdministrador } from "#/modules/casas/http/require-administrador.ts";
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

/** Renomear, mudar o fuso e excluir: só o Administrador. */
function administracaoDaCasa({ casas, relogio }: CasasRoutesDeps): FastifyPluginAsyncZod {
  return async (app) => {
    requireAdministrador(app);

    app.put(
      "/",
      {
        schema: {
          body: dadosDaCasaSchema,
          response: { 200: casaSchema, 404: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const { id, papel } = request.casa;
        const editada = await casas.forCasa(id).editar(request.body);
        if (!editada) return reply.code(404).send(casaNaoEncontrada);
        return casaParaResposta({ ...editada, papel }, relogio);
      },
    );

    app.delete("/", { schema: { body: exclusaoDaCasaSchema } }, async (request, reply) => {
      const { id, nome } = request.casa;
      if (request.body.nome !== nome) {
        return reply.code(422).send({
          code: codigosDasCasas.nomeNaoConfere,
          message: "O nome digitado não é o da Casa.",
        });
      }
      await casas.forCasa(id).excluir();
      return reply.code(204).send();
    });
  };
}

/** A Casa de `:casaId`. Vão atrás de `requireMembro`, que já deixou a Casa em `request.casa`. */
export function casaRoutes(deps: CasasRoutesDeps): FastifyPluginAsyncZod {
  const { casas, relogio } = deps;

  return async (app) => {
    app.get("/", { schema: { response: { 200: casaSchema } } }, async (request) =>
      casaParaResposta(request.casa, relogio),
    );

    // O web chama ao abrir a Casa, para o Gaveta voltar a abrir nela.
    app.put("/uso", async (request, reply) => {
      await casas.forCasa(request.casa.id).usar(request.usuario.id);
      return reply.code(204).send();
    });

    app.register(administracaoDaCasa(deps));
  };
}

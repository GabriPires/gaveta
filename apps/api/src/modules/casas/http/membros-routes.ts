import {
  codigosDosMembros,
  membroSchema,
  novoPapelSchema,
  paramsDoMembroSchema,
  respostaDeErroSchema,
  respostaMembrosSchema,
} from "@gaveta/shared";
import type { FastifyReply } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { requireAdministrador } from "#/modules/casas/http/require-administrador.ts";
import type { CasasRepository, FimDoMembro } from "#/modules/casas/repository/casas-repository.ts";
import { makeListarMembros } from "#/modules/casas/use-cases/listar-membros.ts";

interface MembrosRoutesDeps {
  casas: CasasRepository;
}

function ultimoAdministrador(reply: FastifyReply) {
  return reply.code(409).send({
    code: codigosDosMembros.ultimoAdministrador,
    message: "A Casa não pode ficar sem Administrador. Promova outro Membro antes.",
  });
}

function naoEncontrado(reply: FastifyReply) {
  return reply.code(404).send({
    code: codigosDosMembros.membroNaoEncontrado,
    message: "Membro não encontrado.",
  });
}

function responderAoFim(reply: FastifyReply, fim: FimDoMembro) {
  if (fim === "nao-encontrado") return naoEncontrado(reply);
  if (fim === "ultimo-administrador") return ultimoAdministrador(reply);
  return reply.code(204).send();
}

/** Mudar o papel e remover: só o Administrador. */
function administracaoDosMembros({ casas }: MembrosRoutesDeps): FastifyPluginAsyncZod {
  return async (app) => {
    requireAdministrador(app);

    app.put(
      "/membros/:usuarioId/papel",
      {
        schema: {
          params: paramsDoMembroSchema,
          body: novoPapelSchema,
          response: { 200: membroSchema, 404: respostaDeErroSchema, 409: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const membro = await casas
          .forCasa(request.casa.id)
          .mudarPapel(request.params.usuarioId, request.body.papel);
        if (membro === null) return naoEncontrado(reply);
        if (membro === "ultimo-administrador") return ultimoAdministrador(reply);
        return membro;
      },
    );

    app.delete(
      "/membros/:usuarioId",
      { schema: { params: paramsDoMembroSchema } },
      async (request, reply) =>
        responderAoFim(
          reply,
          await casas.forCasa(request.casa.id).removerMembro(request.params.usuarioId),
        ),
    );
  };
}

/**
 * Os Membros da Casa de `:casaId`. Todo Membro vê a lista e pode sair; só o
 * Administrador muda o papel e remove. Vão atrás de `requireMembro`.
 */
export function membrosRoutes(deps: MembrosRoutesDeps): FastifyPluginAsyncZod {
  const { casas } = deps;
  const listarMembros = makeListarMembros(deps);

  return async (app) => {
    app.get(
      "/membros",
      { schema: { response: { 200: respostaMembrosSchema } } },
      async (request) => ({ membros: await listarMembros(request.casa.id) }),
    );

    // Sair da Casa: os registros que o Membro criou continuam nela (ADR 0001).
    app.delete("/participacao", async (request, reply) =>
      responderAoFim(reply, await casas.forCasa(request.casa.id).removerMembro(request.usuario.id)),
    );

    app.register(administracaoDosMembros(deps));
  };
}

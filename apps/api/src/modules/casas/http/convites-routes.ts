import {
  type Convite,
  codigosDosConvites,
  conviteSchema,
  novoConviteSchema,
  paramsDoConviteSchema,
  respostaConvitesSchema,
  respostaDeErroSchema,
} from "@gaveta/shared";
import type { FastifyReply } from "fastify";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { conviteNaoEncontrado } from "#/modules/casas/http/convite-nao-encontrado.ts";
import { requireAdministrador } from "#/modules/casas/http/require-administrador.ts";
import type {
  Convite as ConviteGuardado,
  RecusaAoConvidar,
} from "#/modules/casas/repository/convites-repository.ts";
import { situacaoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { type ConvidarDeps, makeConvidar } from "#/modules/casas/use-cases/convidar.ts";
import { makeReenviarConvite } from "#/modules/casas/use-cases/reenviar-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/** O Convite como a lista do Administrador mostra: aberto, pendente ou expirado. */
function conviteParaResposta(convite: ConviteGuardado, relogio: Relogio): Convite {
  const situacao = situacaoDoConvite(convite, relogio.agora());
  if (situacao !== "pendente" && situacao !== "expirado") {
    throw new Error(`O Convite ${convite.id} não está aberto.`);
  }
  return {
    id: convite.id,
    email: convite.email,
    enviadoEm: convite.enviadoEm.toString(),
    expiraEm: convite.expiraEm.toString(),
    situacao,
  };
}

const recusas: Record<RecusaAoConvidar, { status: 409; code: string; message: string }> = {
  "convite-aberto": {
    status: 409,
    code: codigosDosConvites.conviteAberto,
    message: "Este e-mail já tem um Convite aberto nesta Casa. Reenvie o que está na lista.",
  },
  "ja-e-membro": {
    status: 409,
    code: codigosDosConvites.jaEMembro,
    message: "Esta pessoa já é Membro da Casa.",
  },
};

function recusar(reply: FastifyReply, motivo: RecusaAoConvidar) {
  const { status, code, message } = recusas[motivo];
  return reply.code(status).send({ code, message });
}

function naoEncontrado(reply: FastifyReply) {
  return reply.code(404).send(conviteNaoEncontrado);
}

/** O id do Convite da rota, ou `null` quando ele nem é um UUID: nenhum Convite o teria. */
function idDoConvite(params: unknown): string | null {
  const resultado = paramsDoConviteSchema.safeParse(params);
  return resultado.success ? resultado.data.conviteId : null;
}

/**
 * Os Convites da Casa de `:casaId`: convidar, listar, reenviar e cancelar. Só o
 * Administrador. Vão atrás de `requireMembro`.
 */
export function convitesRoutes(deps: ConvidarDeps): FastifyPluginAsyncZod {
  const convidar = makeConvidar(deps);
  const reenviarConvite = makeReenviarConvite(deps);

  return async (app) => {
    requireAdministrador(app);

    app.post(
      "/convites",
      {
        schema: {
          body: novoConviteSchema,
          response: { 201: conviteSchema, 409: respostaDeErroSchema },
        },
      },
      async (request, reply) => {
        const convite = await convidar({
          casa: request.casa,
          administrador: request.usuario,
          email: request.body.email,
        });
        if (typeof convite === "string") return recusar(reply, convite);
        return reply.code(201).send(conviteParaResposta(convite, deps.relogio));
      },
    );

    app.get(
      "/convites",
      { schema: { response: { 200: respostaConvitesSchema } } },
      async (request) => {
        const abertos = await deps.convites.forCasa(request.casa.id).abertos();
        return { convites: abertos.map((convite) => conviteParaResposta(convite, deps.relogio)) };
      },
    );

    app.post(
      "/convites/:conviteId/reenvio",
      { schema: { response: { 200: conviteSchema, 404: respostaDeErroSchema } } },
      async (request, reply) => {
        const conviteId = idDoConvite(request.params);
        const convite =
          conviteId &&
          (await reenviarConvite({
            casa: request.casa,
            administrador: request.usuario,
            conviteId,
          }));
        if (!convite) return naoEncontrado(reply);
        return conviteParaResposta(convite, deps.relogio);
      },
    );

    // O Convite cancelado sai da lista, e o link dele passa a dizer que foi cancelado.
    app.delete("/convites/:conviteId", async (request, reply) => {
      const conviteId = idDoConvite(request.params);
      const cancelado =
        conviteId !== null &&
        (await deps.convites.forCasa(request.casa.id).cancelar(conviteId, deps.relogio.agora()));
      if (!cancelado) return naoEncontrado(reply);
      return reply.code(204).send();
    });
  };
}

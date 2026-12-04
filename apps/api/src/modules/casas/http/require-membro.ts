import { codigosDasCasas } from "@gaveta/shared";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import type { CasaDoMembro, CasasRepository } from "#/modules/casas/repository/casas-repository.ts";

declare module "fastify" {
  interface FastifyRequest {
    /** A Casa da rota, vista pelo Usuário da sessão, nas rotas atrás de `requireMembro`. */
    casa: CasaDoMembro;
  }
}

const casaId = z.object({ casaId: z.uuid() });

/**
 * Confere, antes de qualquer caso de uso, que o Usuário da sessão é Membro da
 * Casa de `:casaId` (ADR 0007). Quem não é recebe a mesma resposta de uma Casa
 * que não existe, para não descobrir que ela existe. Vai num contexto do
 * Fastify sob `/casas/:casaId`, dentro de um que já exige sessão.
 */
export function requireMembro(app: FastifyInstance, casas: CasasRepository) {
  const casasDasRequisicoes = new WeakMap<FastifyRequest, CasaDoMembro>();
  app.decorateRequest("casa", {
    getter() {
      const casa = casasDasRequisicoes.get(this);
      if (!casa) throw new Error("request.casa só existe nas rotas atrás de requireMembro.");
      return casa;
    },
  });
  app.addHook("onRequest", async (request, reply) => {
    const params = casaId.safeParse(request.params);
    const casa = params.success
      ? await casas.forCasa(params.data.casaId).doMembro(request.usuario.id)
      : null;
    if (!casa) {
      return reply.code(404).send({
        code: codigosDasCasas.casaNaoEncontrada,
        message: "Casa não encontrada.",
      });
    }
    casasDasRequisicoes.set(request, casa);
  });
}

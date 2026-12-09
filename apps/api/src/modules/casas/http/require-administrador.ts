import { codigosDasCasas } from "@gaveta/shared";
import type { FastifyInstance } from "fastify";

/**
 * Recusa, em todas as rotas do contexto do Fastify em que é chamado, o Membro
 * que não é Administrador da Casa. Vai dentro de um contexto que já passou por
 * `requireMembro`: quem nem é Membro recebe antes o 404 da Casa.
 */
export function requireAdministrador(app: FastifyInstance) {
  app.addHook("onRequest", async (request, reply) => {
    if (request.casa.papel === "administrador") return;
    return reply.code(403).send({
      code: codigosDasCasas.soAdministrador,
      message: "Só quem administra a Casa pode fazer isso.",
    });
  });
}

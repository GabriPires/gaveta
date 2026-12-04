import { codigosDoAcesso } from "@gaveta/shared";
import { fromNodeHeaders } from "better-auth/node";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type { Auth } from "#/modules/acesso/auth.ts";

export interface UsuarioDaSessao {
  id: string;
  nome: string;
  email: string;
}

declare module "fastify" {
  interface FastifyRequest {
    /** O Usuário da sessão, nas rotas atrás de `requireUsuario`. */
    usuario: UsuarioDaSessao;
  }
}

/**
 * Exige sessão em todas as rotas do contexto do Fastify em que é chamado: sem
 * ela, 401. Com ela, o Usuário fica em `request.usuario`.
 */
export function requireUsuario(app: FastifyInstance, auth: Auth) {
  const usuarios = new WeakMap<FastifyRequest, UsuarioDaSessao>();
  app.decorateRequest("usuario", {
    getter() {
      const usuario = usuarios.get(this);
      if (!usuario) throw new Error("request.usuario só existe nas rotas atrás de requireUsuario.");
      return usuario;
    },
  });
  app.addHook("onRequest", async (request, reply) => {
    const sessao = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
    if (!sessao) {
      return reply.code(401).send({
        code: codigosDoAcesso.semSessao,
        message: "Entre no Gaveta para continuar.",
      });
    }
    usuarios.set(request, { id: sessao.user.id, nome: sessao.user.name, email: sessao.user.email });
  });
}

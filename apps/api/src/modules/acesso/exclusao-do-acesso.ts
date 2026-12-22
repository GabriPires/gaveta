import { codigosDoAcesso, codigosDosMembros, exclusaoDoAcessoSchema } from "@gaveta/shared";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, sensitiveSessionMiddleware } from "better-auth/api";
import { deleteSessionCookie } from "better-auth/cookies";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";

/** Onde a exclusão do acesso responde, dentro do Better Auth, com o limite de tentativas dele. */
export const caminhoDaExclusao = "/excluir-acesso";

const recusas = {
  "ultimo-administrador": {
    code: codigosDosMembros.ultimoAdministrador,
    message: "Você é o último Administrador de uma Casa. Promova outro Membro antes.",
  },
  "casas-por-confirmar": {
    code: codigosDoAcesso.casasPorConfirmar,
    message: "Confirme a exclusão das Casas em que você é o único Membro.",
  },
} as const;

/**
 * A exclusão do acesso pelo próprio Usuário. É um endpoint nosso no Better Auth
 * (ADR 0008), porque a rota de exclusão dele não leva a confirmação das Casas.
 * Confere a senha e exclui o Usuário e as participações dele de uma vez só: se
 * algo falhar, nada mudou, e ele pode pedir de novo.
 */
export function exclusaoDoAcesso(casas: CasasRepository) {
  return {
    id: "exclusao-do-acesso",
    endpoints: {
      excluirAcesso: createAuthEndpoint(
        caminhoDaExclusao,
        { method: "POST", use: [sensitiveSessionMiddleware], body: exclusaoDoAcessoSchema },
        async (contexto) => {
          const { internalAdapter, password, session } = contexto.context;
          const usuarioId = session.user.id;
          const { senha, casasConfirmadas } = contexto.body;

          const hash = (await internalAdapter.findCredentialAccount(usuarioId))?.password;
          if (!hash || !(await password.verify({ hash, password: senha }))) {
            // O mesmo código da troca de senha.
            throw new APIError("BAD_REQUEST", {
              code: "INVALID_PASSWORD",
              message: "A senha não confere.",
            });
          }

          const fim = await casas.excluirUsuario({ usuarioId, casasConfirmadas });
          if (fim !== "excluido") throw new APIError("CONFLICT", recusas[fim]);

          deleteSessionCookie(contexto);
          return contexto.json({ success: true });
        },
      ),
    },
  } satisfies BetterAuthPlugin;
}

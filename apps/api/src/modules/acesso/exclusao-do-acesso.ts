import { codigosDoAcesso, codigosDosMembros, exclusaoDoAcessoSchema } from "@gaveta/shared";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, sensitiveSessionMiddleware } from "better-auth/api";
import { deleteSessionCookie } from "better-auth/cookies";
import type { makeSairDasCasas } from "#/modules/casas/use-cases/sair-das-casas.ts";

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
 * Confere a senha, tira o Usuário das Casas e só então apaga o Usuário, com as
 * sessões dele em todos os aparelhos. Se algo falhar no meio, ele continua com
 * o acesso e pode pedir de novo.
 */
export function exclusaoDoAcesso(sairDasCasas: ReturnType<typeof makeSairDasCasas>) {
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

          const saida = await sairDasCasas({ usuarioId, casasConfirmadas });
          if (saida !== "saiu") throw new APIError("CONFLICT", recusas[saida]);

          await internalAdapter.deleteUser(usuarioId);
          deleteSessionCookie(contexto);
          return contexto.json({ success: true });
        },
      ),
    },
  } satisfies BetterAuthPlugin;
}

import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { ConvitesRepository } from "#/modules/casas/repository/convites-repository.ts";
import { situacaoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/** Por que o aceite foi recusado. */
export type RecusaDoAceite =
  | "nao-encontrado"
  | "expirado"
  | "cancelado"
  | "aceito"
  | "de-outro-email";

export function makeAceitarConvite({
  convites,
  relogio,
}: {
  convites: ConvitesRepository;
  relogio: Relogio;
}) {
  /**
   * Faz o Usuário da sessão Membro da Casa do Convite. Só aceita quem entrou
   * com o e-mail convidado, e só o Convite pendente.
   */
  return async ({
    token,
    usuario,
  }: {
    token: string;
    usuario: { id: string; email: string };
  }): Promise<{ casaId: string } | RecusaDoAceite> => {
    const tokenHash = hashDoToken(token);
    const convite = await convites.porToken(tokenHash);
    if (!convite) return "nao-encontrado";
    const agora = relogio.agora();
    const situacao = situacaoDoConvite(convite, agora);
    if (situacao !== "pendente") return situacao;
    if (convite.email !== normalizarEmail(usuario.email)) return "de-outro-email";

    // Entre a leitura e o aceite, o Convite pode ter sido cancelado ou reenviado.
    const aceito = await convites.forCasa(convite.casaId).aceitar(tokenHash, usuario.id, agora);
    return aceito ? { casaId: convite.casaId } : "nao-encontrado";
  };
}

import type {
  ConviteDoLink,
  ConvitesRepository,
} from "#/modules/casas/repository/convites-repository.ts";
import {
  type ImpedimentoDoConvite,
  impedimentoDoConvite,
} from "#/modules/casas/situacao-do-convite.ts";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/** Por que o aceite foi recusado. */
export type RecusaDoAceite = "nao-encontrado" | ImpedimentoDoConvite;

export function makeAceitarConvite({
  convites,
  relogio,
}: {
  convites: ConvitesRepository;
  relogio: Relogio;
}) {
  /** O Convite do token, se este e-mail pode aceitá-lo agora; senão, por que não. */
  const conviteParaAceitar = async (
    tokenHash: string,
    email: string,
  ): Promise<ConviteDoLink | RecusaDoAceite> => {
    const convite = await convites.porToken(tokenHash);
    if (!convite) return "nao-encontrado";
    return impedimentoDoConvite(convite, email, relogio.agora()) ?? convite;
  };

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
    const convite = await conviteParaAceitar(tokenHash, usuario.email);
    if (typeof convite === "string") return convite;

    const aceito = await convites
      .forCasa(convite.casaId)
      .aceitar(tokenHash, usuario.id, relogio.agora());
    if (aceito) return { casaId: convite.casaId };
    // Entre a leitura e o aceite, o Convite mudou: a recusa diz como ele está agora.
    const agora = await conviteParaAceitar(tokenHash, usuario.email);
    return typeof agora === "string" ? agora : "nao-encontrado";
  };
}

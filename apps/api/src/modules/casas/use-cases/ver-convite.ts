import type { SituacaoDoConvite } from "@gaveta/shared";
import type {
  ConviteDoLink,
  ConvitesRepository,
} from "#/modules/casas/repository/convites-repository.ts";
import { situacaoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export function makeVerConvite({
  convites,
  relogio,
}: {
  convites: ConvitesRepository;
  relogio: Relogio;
}) {
  /** O Convite do link, em qualquer situação, ou `null` quando o token não é de nenhum. */
  return async (
    token: string,
  ): Promise<(ConviteDoLink & { situacao: SituacaoDoConvite }) | null> => {
    const convite = await convites.porToken(hashDoToken(token));
    return convite && { ...convite, situacao: situacaoDoConvite(convite, relogio.agora()) };
  };
}

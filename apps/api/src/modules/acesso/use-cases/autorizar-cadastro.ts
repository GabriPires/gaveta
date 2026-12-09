import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";
import type { ConvitesRepository } from "#/modules/casas/repository/convites-repository.ts";
import { impedimentoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface PedidoDeCadastro {
  email: string;
  /** O token do link do Convite, quando a pessoa se cadastra por ele. */
  tokenDoConvite?: string;
}

export interface Autorizacao {
  autorizado: boolean;
  /** O link do Convite chegou a este e-mail: quem o abriu prova que o e-mail é seu. */
  emailConfirmado: boolean;
}

/**
 * A regra de entrada (ADR 0008): só se cadastra quem tem Convite pendente ou
 * está na Lista de permitidos. Quem se cadastra pelo link do próprio Convite já
 * sai com o e-mail confirmado.
 */
export function makeAutorizarCadastro({
  listaDePermitidos,
  convites,
  relogio,
}: {
  listaDePermitidos: ListaDePermitidosRepository;
  convites: ConvitesRepository;
  relogio: Relogio;
}) {
  return async ({ email, tokenDoConvite }: PedidoDeCadastro): Promise<Autorizacao> => {
    const normalizado = normalizarEmail(email);
    const agora = relogio.agora();

    if (tokenDoConvite) {
      const convite = await convites.porToken(hashDoToken(tokenDoConvite));
      if (convite && !impedimentoDoConvite(convite, normalizado, agora)) {
        return { autorizado: true, emailConfirmado: true };
      }
    }

    const autorizado =
      (await convites.temPendente(normalizado, agora)) ||
      (await listaDePermitidos.contem(normalizado));
    return { autorizado, emailConfirmado: false };
  };
}

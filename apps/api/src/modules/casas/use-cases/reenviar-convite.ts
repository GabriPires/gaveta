import { emailDoConvite, linkDoConvite } from "#/modules/casas/email-do-convite.ts";
import type { Convite } from "#/modules/casas/repository/convites-repository.ts";
import { prazoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { gerarTokenDoConvite } from "#/modules/casas/token-do-convite.ts";
import type { ConvidarDeps, QuemConvida } from "#/modules/casas/use-cases/convidar.ts";

export function makeReenviarConvite({ convites, envioDeEmail, relogio, baseUrl }: ConvidarDeps) {
  /**
   * Manda um link novo, que vale 7 dias a partir de agora, e invalida o
   * anterior. Quem reenvia passa a ser quem convidou. `null` quando nenhum
   * Convite aberto da Casa tem esse id.
   */
  return async ({
    casa,
    administrador,
    conviteId,
  }: QuemConvida & { conviteId: string }): Promise<Convite | null> => {
    const { token, tokenHash } = gerarTokenDoConvite();
    const enviadoEm = relogio.agora();
    const convite = await convites.forCasa(casa.id).reenviar(conviteId, {
      tokenHash,
      convidadoPorId: administrador.id,
      enviadoEm,
      expiraEm: prazoDoConvite(enviadoEm),
    });
    if (!convite) return null;

    await envioDeEmail.enviar(
      emailDoConvite({
        para: convite.email,
        nomeDaCasa: casa.nome,
        nomeDeQuemConvidou: administrador.nome,
        link: linkDoConvite(baseUrl, token),
      }),
    );
    return convite;
  };
}

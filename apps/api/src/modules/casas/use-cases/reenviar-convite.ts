import type { Convite } from "#/modules/casas/repository/convites-repository.ts";
import {
  type ConvidarDeps,
  enviarConvite,
  type QuemConvida,
} from "#/modules/casas/use-cases/convidar.ts";

export function makeReenviarConvite(deps: ConvidarDeps) {
  /**
   * Manda um link novo, que vale 7 dias a partir de agora, e invalida o
   * anterior. Quem reenvia passa a ser quem convidou: é o nome dele que vai no
   * e-mail. `null` quando nenhum Convite aberto da Casa tem esse id.
   */
  return ({ conviteId, ...quem }: QuemConvida & { conviteId: string }): Promise<Convite | null> =>
    enviarConvite(deps, quem, (envio) =>
      deps.convites.forCasa(quem.casa.id).reenviar(conviteId, envio),
    );
}

import type { CasaDoMembro, CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/** O fuso de toda Casa nova: o horário de Brasília (ADR 0013). */
export const fusoPadrao = "America/Sao_Paulo";

export function makeCriarCasa({ casas, relogio }: { casas: CasasRepository; relogio: Relogio }) {
  /** Quem cria vira o Administrador, e o Gaveta passa a abrir na Casa nova. */
  return async ({
    nome,
    usuarioId,
  }: {
    nome: string;
    usuarioId: string;
  }): Promise<CasaDoMembro> => {
    const casa = await casas.criar({
      nome,
      fuso: fusoPadrao,
      administradorId: usuarioId,
      criadaEm: relogio.agora(),
    });
    await casas.forCasa(casa.id).usar(usuarioId);
    return { ...casa, papel: "administrador" };
  };
}

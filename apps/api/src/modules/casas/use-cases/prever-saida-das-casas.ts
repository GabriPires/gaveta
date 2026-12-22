import type { SituacaoDaSaida } from "@gaveta/shared";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { situacaoDaSaida } from "#/modules/casas/situacao-da-saida.ts";
import { makeListarCasas } from "#/modules/casas/use-cases/listar-casas.ts";

/** Uma Casa do Usuário, e o que a saída dele faria com ela. */
export interface SaidaDaCasa {
  id: string;
  nome: string;
  situacao: SituacaoDaSaida;
}

export function makePreverSaidaDasCasas({ casas }: { casas: CasasRepository }) {
  const listarCasas = makeListarCasas({ casas });

  /** O que aconteceria com cada Casa do Usuário, pelo nome, se ele saísse de todas agora. */
  return async (usuarioId: string): Promise<SaidaDaCasa[]> => {
    const { casas: doUsuario } = await listarCasas(usuarioId);
    const saidas = await Promise.all(
      doUsuario.map(async ({ id, nome }) => {
        const situacao = situacaoDaSaida(await casas.forCasa(id).membros(), usuarioId);
        // Quem saiu da Casa entre uma leitura e a outra não tem mais o que decidir sobre ela.
        return situacao === null ? [] : [{ id, nome, situacao }];
      }),
    );
    return saidas.flat();
  };
}

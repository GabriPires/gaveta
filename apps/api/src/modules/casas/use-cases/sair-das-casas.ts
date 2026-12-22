import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";
import { makePreverSaidaDasCasas } from "#/modules/casas/use-cases/prever-saida-das-casas.ts";

/** Como terminou o pedido de sair de todas as Casas: o Usuário saiu, ou por que não. */
export type SaidaDasCasas = "saiu" | "ultimo-administrador" | "casas-por-confirmar";

export function makeSairDasCasas({ casas }: { casas: CasasRepository }) {
  const preverSaidaDasCasas = makePreverSaidaDasCasas({ casas });

  /**
   * Tira de todas as Casas o Usuário que vai excluir o acesso. Os registros
   * dele ficam, e as Casas em que ele está sozinho são excluídas, se ele as
   * confirmou. Confere tudo antes de mudar qualquer coisa.
   */
  return async ({
    usuarioId,
    casasConfirmadas,
  }: {
    usuarioId: string;
    casasConfirmadas: string[];
  }): Promise<SaidaDasCasas> => {
    const saidas = await preverSaidaDasCasas(usuarioId);
    if (saidas.some(({ situacao }) => situacao === "ultimo-administrador")) {
      return "ultimo-administrador";
    }
    const sozinho = saidas.filter(({ situacao }) => situacao === "sozinho");
    if (!sozinho.every(({ id }) => casasConfirmadas.includes(id))) return "casas-por-confirmar";

    // Cada Casa confere de novo ao mudar: alguém pode ter entrado ou saído depois da leitura. As
    // exclusões ficam por último, para uma recusa no meio não chegar depois de apagar uma Casa.
    for (const { id } of saidas.filter(({ situacao }) => situacao === "livre")) {
      const fim = await casas.forCasa(id).removerMembro(usuarioId);
      if (fim === "ultimo-administrador") return fim;
    }
    for (const { id } of sozinho) {
      if (!(await casas.forCasa(id).excluirSeSozinho(usuarioId))) return "ultimo-administrador";
    }
    return "saiu";
  };
}

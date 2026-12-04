import type {
  CasasDoUsuario,
  CasasRepository,
} from "#/modules/casas/repository/casas-repository.ts";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function makeListarCasas({ casas }: { casas: CasasRepository }) {
  /** As Casas de que o Usuário é Membro, pelo nome, e a última que ele usou. */
  return async (usuarioId: string): Promise<CasasDoUsuario> => {
    const doUsuario = await casas.doUsuario(usuarioId);
    return {
      ...doUsuario,
      casas: doUsuario.casas.toSorted((a, b) => porNome.compare(a.nome, b.nome)),
    };
  };
}

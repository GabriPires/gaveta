import type { Comodo, ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function makeListarComodos({ comodos }: { comodos: ComodosRepository }) {
  /** Os Cômodos da Casa, pelo nome. */
  return async (casaId: string): Promise<Comodo[]> => {
    const daCasa = await comodos.forCasa(casaId).todos();
    return daCasa.toSorted((a, b) => porNome.compare(a.nome, b.nome));
  };
}

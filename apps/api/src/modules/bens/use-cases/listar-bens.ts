import type { FiltroDosBens } from "@gaveta/shared";
import type { Bem, BensRepository } from "#/modules/bens/repository/bens-repository.ts";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function makeListarBens({ bens }: { bens: BensRepository }) {
  /** Os Bens da Casa, pelo nome, só os de um Cômodo ou os sem Cômodo quando o filtro pede. */
  return async (casaId: string, filtro: FiltroDosBens = {}): Promise<Bem[]> => {
    const daCasa = await bens.forCasa(casaId).todos(filtro);
    return daCasa.toSorted((a, b) => porNome.compare(a.nome, b.nome));
  };
}

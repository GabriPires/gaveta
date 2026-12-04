import type { CasaDaLista, RespostaCasas } from "@gaveta/shared";

/** A Casa onde o Gaveta abre: a última que o Usuário usou, ou a primeira dele. */
export function casaDeAbertura({ casas, ultimaCasaId }: RespostaCasas): CasaDaLista | undefined {
  return casas.find((casa) => casa.id === ultimaCasaId) ?? casas[0];
}

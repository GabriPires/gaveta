import type { Assinatura, Autoria } from "#/autoria/autoria.ts";

export interface Comodo {
  /** Um UUID. */
  id: string;
  nome: string;
  autoria: Autoria;
}

/** Por que um nome não foi aceito: a Casa já tem um Cômodo com ele, sem diferenciar maiúsculas. */
export type RecusaDoNome = "comodo-repetido";

/** A porta dos Cômodos. Tudo nasce preso a uma Casa, por `forCasa` (ADR 0007). */
export interface ComodosRepository {
  forCasa(casaId: string): ComodosDaCasaRepository;
}

/** Os Cômodos de uma Casa, presos a ela. Os nomes chegam sem espaços nas pontas. */
export interface ComodosDaCasaRepository {
  /** Sem ordem garantida. */
  todos(): Promise<Comodo[]>;
  criar(nome: string, assinatura: Assinatura): Promise<Comodo | RecusaDoNome>;
  /**
   * Renomear é a alteração do Cômodo: grava quem renomeou e quando. `null`
   * quando nenhum Cômodo desta Casa tem esse id. Trocar só as maiúsculas do
   * próprio nome vale.
   */
  renomear(
    comodoId: string,
    nome: string,
    assinatura: Assinatura,
  ): Promise<Comodo | RecusaDoNome | null>;
  /**
   * Remove o Cômodo, e os Bens dele ficam sem Cômodo. `false` quando nenhum
   * Cômodo desta Casa tem esse id.
   */
  remover(comodoId: string): Promise<boolean>;
}

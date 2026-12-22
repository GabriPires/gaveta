import type { DadosDaCompra, EdicaoDaCompra, NovaCompra } from "@gaveta/shared";
import type { Assinatura, Autoria } from "#/autoria/autoria.ts";
import type { Bem, RecusaDoBem } from "#/modules/bens/repository/bens-repository.ts";

/** Um Bem visto pela Compra dele. */
export type BemDaCompra = Omit<Bem, "compra">;

export interface Compra extends DadosDaCompra {
  /** Um UUID. */
  id: string;
  /** Sem ordem garantida. Sempre há pelo menos um. */
  bens: BemDaCompra[];
  autoria: Autoria;
}

/**
 * Por que a edição não foi gravada: o Cômodo de um dos Bens não é desta Casa, um
 * dos Bens citados não é mais desta Compra, ou ela ficaria sem nenhum Bem.
 */
export type RecusaDaEdicao = RecusaDoBem | "bem-nao-encontrado" | "compra-sem-bem";

/** O fim do pedido de excluir: `bens-por-confirmar` quando a Compra tem um Bem que ninguém confirmou. */
export type FimDaExclusaoDaCompra = "excluida" | "nao-encontrada" | "bens-por-confirmar";

/** A porta das Compras. Tudo nasce preso a uma Casa, por `forCasa` (ADR 0007). */
export interface ComprasRepository {
  forCasa(casaId: string): ComprasDaCasaRepository;
}

/** As Compras de uma Casa, presas a ela. */
export interface ComprasDaCasaRepository {
  /** `null` quando nenhuma Compra desta Casa tem esse id. */
  porId(compraId: string): Promise<Compra | null>;
  /**
   * Cadastra a Compra e os Bens dela, todos criados por quem assina. Tudo ou
   * nada: a recusa de um Bem não deixa nem a Compra nem os outros.
   */
  cadastrar(nova: NovaCompra, assinatura: Assinatura): Promise<Compra | RecusaDoBem>;
  /**
   * Troca os dados da Compra, grava os Bens citados, acrescenta os que não têm
   * id e exclui os de `bensExcluidos`, tudo ou nada. Quem assina fica como quem
   * alterou por último a Compra e os Bens que mudaram. O Bem que a edição não
   * cita fica como estava. `null` quando nenhuma Compra desta Casa tem esse id.
   */
  editar(
    compraId: string,
    edicao: EdicaoDaCompra,
    assinatura: Assinatura,
  ): Promise<Compra | RecusaDaEdicao | null>;
  /**
   * Exclui a Compra e todos os Bens dela, a não ser que algum não esteja entre
   * os `bensConfirmados`.
   */
  excluir(compraId: string, bensConfirmados: string[]): Promise<FimDaExclusaoDaCompra>;
}

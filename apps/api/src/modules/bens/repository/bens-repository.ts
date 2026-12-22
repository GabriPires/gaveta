import type { CompraDoBem, DadosDoBem, FiltroDosBens } from "@gaveta/shared";
import type { Assinatura, Autoria } from "#/autoria/autoria.ts";
import type { Comodo } from "#/modules/casas/repository/comodos-repository.ts";

export interface Bem {
  /** Um UUID. */
  id: string;
  nome: string;
  marca: string | null;
  modelo: string | null;
  numeroDeSerie: string | null;
  /** `null` quando o Bem não tem Cômodo, ou quando o dele foi removido. */
  comodo: Pick<Comodo, "id" | "nome"> | null;
  /** Em centavos (ADR 0005). */
  valor: number | null;
  /** `null` no Bem sem Compra. */
  compra: CompraDoBem | null;
  autoria: Autoria;
}

/** Por que o Bem não foi gravado: o Cômodo informado não é desta Casa, ou não existe mais. */
export type RecusaDoBem = "comodo-nao-encontrado";

/**
 * O fim do pedido de excluir um Bem: `ultimo-da-compra` quando ele é o único da
 * Compra dele, que não existe sem Bem.
 */
export type FimDaExclusaoDoBem = "excluido" | "nao-encontrado" | "ultimo-da-compra";

/** A porta dos Bens. Tudo nasce preso a uma Casa, por `forCasa` (ADR 0007). */
export interface BensRepository {
  forCasa(casaId: string): BensDaCasaRepository;
}

/** Os Bens de uma Casa, presos a ela. */
export interface BensDaCasaRepository {
  /** Sem ordem garantida. Com `comodo`, só os Bens desse Cômodo, ou os sem Cômodo (`nenhum`). */
  todos(filtro?: FiltroDosBens): Promise<Bem[]>;
  /** `null` quando nenhum Bem desta Casa tem esse id. */
  porId(bemId: string): Promise<Bem | null>;
  /** Cadastra um Bem sem Compra, criado e alterado por último por quem assina. */
  cadastrar(dados: DadosDoBem, assinatura: Assinatura): Promise<Bem | RecusaDoBem>;
  /**
   * Troca os dados do Bem pelos informados, com quem assina como quem alterou
   * por último; a criação e a Compra ficam como estavam. `null` quando nenhum
   * Bem desta Casa tem esse id.
   */
  editar(
    bemId: string,
    dados: DadosDoBem,
    assinatura: Assinatura,
  ): Promise<Bem | RecusaDoBem | null>;
  /** Exclui o Bem, a não ser que a Compra dele fique sem nenhum. */
  excluir(bemId: string): Promise<FimDaExclusaoDoBem>;
}

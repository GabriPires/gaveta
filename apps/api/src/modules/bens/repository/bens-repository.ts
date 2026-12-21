import type { DadosDoBem, FiltroDosBens } from "@gaveta/shared";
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
  autoria: Autoria;
}

/** Por que o Bem não foi gravado: o Cômodo informado não é desta Casa, ou não existe mais. */
export type RecusaDoBem = "comodo-nao-encontrado";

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
  /** Cadastra o Bem, criado e alterado por último por quem assina. */
  cadastrar(dados: DadosDoBem, assinatura: Assinatura): Promise<Bem | RecusaDoBem>;
  /**
   * Troca os dados do Bem pelos informados, com quem assina como quem alterou
   * por último; a criação fica como estava. `null` quando nenhum Bem desta
   * Casa tem esse id.
   */
  editar(
    bemId: string,
    dados: DadosDoBem,
    assinatura: Assinatura,
  ): Promise<Bem | RecusaDoBem | null>;
  /** `false` quando nenhum Bem desta Casa tem esse id. */
  excluir(bemId: string): Promise<boolean>;
}

import type { DadosDaCasa, Papel } from "@gaveta/shared";
import type { RecusaDaSaida } from "#/modules/casas/situacao-da-saida.ts";

export interface Casa {
  /** Um UUID. */
  id: string;
  nome: string;
  /** O fuso horário da Casa, um identificador IANA (ADR 0013). */
  fuso: string;
}

/** Uma Casa vista por um Membro dela. */
export interface CasaDoMembro extends Casa {
  papel: Papel;
}

/** Um Usuário que participa de uma Casa, com o papel dele nela. */
export interface Membro {
  usuarioId: string;
  nome: string;
  email: string;
  papel: Papel;
}

/**
 * Como terminou o pedido de tirar um Membro da Casa: ele saiu, ele é o último
 * Administrador (e nada mudou), ou nenhum Membro desta Casa tem o id.
 */
export type FimDoMembro = "removido" | "ultimo-administrador" | "nao-encontrado";

export interface NovaCasa {
  nome: string;
  fuso: string;
  /** O Usuário que cria a Casa e vira o primeiro Administrador dela. */
  administradorId: string;
  criadaEm: Temporal.Instant;
}

export interface CasasDoUsuario {
  /** Sem ordem garantida. */
  casas: CasaDoMembro[];
  /** A última Casa que o Usuário usou, entre as de que ele ainda é Membro. */
  ultimaCasaId: string | null;
}

export interface ExclusaoDoUsuario {
  usuarioId: string;
  /** As Casas que o Usuário aceitou perder junto, por estar sozinho nelas. */
  casasConfirmadas: string[];
}

/**
 * A porta das Casas e dos seus Membros. Criar uma Casa, listar as de um Usuário
 * e excluir o Usuário atravessam Casas; o resto nasce preso a uma Casa, por
 * `forCasa` (ADR 0007).
 */
export interface CasasRepository {
  criar(nova: NovaCasa): Promise<Casa>;
  doUsuario(usuarioId: string): Promise<CasasDoUsuario>;
  /**
   * Exclui o Usuário, com a senha e as sessões dele: ele sai de todas as Casas,
   * os registros que criou ficam com o nome dele, e as Casas em que está sozinho
   * são excluídas. Tudo ou nada, mesmo com pedidos ao mesmo tempo: na recusa,
   * nenhuma Casa mudou.
   */
  excluirUsuario(exclusao: ExclusaoDoUsuario): Promise<"excluido" | RecusaDaSaida>;
  forCasa(casaId: string): CasaRepository;
}

/** O que se faz dentro de uma Casa, preso a ela. */
export interface CasaRepository {
  /** A Casa, vista pelo Usuário: `null` quando ela não existe ou ele não é Membro dela. */
  doMembro(usuarioId: string): Promise<CasaDoMembro | null>;
  /**
   * Guarda a Casa como a última que o Usuário usou. Devolve `false`, sem mudar
   * nada, quando ele não é Membro dela.
   */
  usar(usuarioId: string): Promise<boolean>;
  /** Os Membros da Casa. Sem ordem garantida. */
  membros(): Promise<Membro[]>;
  /**
   * Promove ou rebaixa o Membro. Recusa rebaixar o último Administrador, mesmo
   * com pedidos ao mesmo tempo. `null` quando nenhum Membro desta Casa tem o id.
   */
  mudarPapel(usuarioId: string, papel: Papel): Promise<Membro | "ultimo-administrador" | null>;
  /**
   * Tira o Membro da Casa, a pedido dele ou de um Administrador. Os registros
   * que ele criou ficam. Recusa tirar o último Administrador, mesmo com pedidos
   * ao mesmo tempo, e também quem está sozinho na Casa.
   */
  removerMembro(usuarioId: string): Promise<FimDoMembro>;
  /** Troca o nome e o fuso. `null` quando a Casa não existe mais. */
  editar(dados: DadosDaCasa): Promise<Casa | null>;
  /**
   * Exclui a Casa, com tudo o que é dela: as participações, os Convites e os
   * registros. `false` quando ela não existe mais.
   */
  excluir(): Promise<boolean>;
}

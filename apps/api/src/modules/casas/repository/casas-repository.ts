import type { Papel } from "@gaveta/shared";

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

/**
 * A porta das Casas e dos seus Membros. Criar uma Casa e listar as de um
 * Usuário atravessam Casas; o resto nasce preso a uma Casa, por `forCasa`
 * (ADR 0007).
 */
export interface CasasRepository {
  criar(nova: NovaCasa): Promise<Casa>;
  doUsuario(usuarioId: string): Promise<CasasDoUsuario>;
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
}

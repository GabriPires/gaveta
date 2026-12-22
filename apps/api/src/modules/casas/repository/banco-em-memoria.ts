import type { Papel } from "@gaveta/shared";
import type { Casa } from "#/modules/casas/repository/casas-repository.ts";
import type { Comodo } from "#/modules/casas/repository/comodos-repository.ts";
import type { Convite } from "#/modules/casas/repository/convites-repository.ts";

export interface MembroEmMemoria {
  casaId: string;
  usuarioId: string;
  papel: Papel;
}

export interface ConviteEmMemoria extends Convite {
  tokenHash: string;
}

export interface ComodoEmMemoria extends Comodo {
  casaId: string;
}

/**
 * As tabelas do módulo de Casas, em memória: os adaptadores de teste do módulo
 * leem e escrevem aqui, como os do Drizzle no banco. Os Usuários ficam no
 * lugar da tabela do Better Auth.
 */
export interface BancoEmMemoria {
  usuarios: Map<string, { nome: string; email: string }>;
  casas: Map<string, Casa>;
  membros: MembroEmMemoria[];
  /** A última Casa de cada Usuário. */
  ultimas: Map<string, string>;
  convites: ConviteEmMemoria[];
  comodos: ComodoEmMemoria[];
}

export function createBancoEmMemoria(): BancoEmMemoria {
  return {
    usuarios: new Map(),
    casas: new Map(),
    membros: [],
    ultimas: new Map(),
    convites: [],
    comodos: [],
  };
}

export function membroDe(banco: BancoEmMemoria, casaId: string, usuarioId: string) {
  return banco.membros.find((membro) => membro.casaId === casaId && membro.usuarioId === usuarioId);
}

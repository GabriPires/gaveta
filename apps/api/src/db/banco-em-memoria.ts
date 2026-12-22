import type { DadosDaCompra, DadosDoBem, Papel } from "@gaveta/shared";
import type { Autoria } from "#/autoria/autoria.ts";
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

export interface BemEmMemoria extends DadosDoBem {
  id: string;
  casaId: string;
  compraId: string | null;
  autoria: Autoria;
}

export interface CompraEmMemoria extends DadosDaCompra {
  id: string;
  casaId: string;
  autoria: Autoria;
}

/**
 * As tabelas da API, em memória, como o `schema.ts` as reúne para o Drizzle: os
 * adaptadores de teste de cada módulo leem e escrevem aqui. Os Usuários ficam
 * no lugar da tabela do Better Auth.
 */
export interface BancoEmMemoria {
  usuarios: Map<string, { nome: string; email: string }>;
  casas: Map<string, Casa>;
  membros: MembroEmMemoria[];
  /** A última Casa de cada Usuário. */
  ultimas: Map<string, string>;
  convites: ConviteEmMemoria[];
  comodos: ComodoEmMemoria[];
  bens: BemEmMemoria[];
  compras: CompraEmMemoria[];
}

export function createBancoEmMemoria(): BancoEmMemoria {
  return {
    usuarios: new Map(),
    casas: new Map(),
    membros: [],
    ultimas: new Map(),
    convites: [],
    comodos: [],
    bens: [],
    compras: [],
  };
}

export function membroDe(banco: BancoEmMemoria, casaId: string, usuarioId: string) {
  return banco.membros.find((membro) => membro.casaId === casaId && membro.usuarioId === usuarioId);
}

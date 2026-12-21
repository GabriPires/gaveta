import type { Assinante } from "#/autoria/autoria.ts";
import type {
  Comodo,
  ComodosRepository,
  RecusaDoNome,
} from "#/modules/casas/repository/comodos-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface RenomearComodoDeps {
  comodos: ComodosRepository;
  relogio: Relogio;
}

export function makeRenomearComodo({ comodos, relogio }: RenomearComodoDeps) {
  /**
   * Renomeia o Cômodo, alterado agora por quem pede. `null` quando o Cômodo não
   * é da Casa; recusa o nome de outro Cômodo dela.
   */
  return ({
    casaId,
    comodoId,
    autor,
    nome,
  }: {
    casaId: string;
    comodoId: string;
    autor: Assinante;
    nome: string;
  }): Promise<Comodo | RecusaDoNome | null> =>
    comodos.forCasa(casaId).renomear(comodoId, nome, { por: autor, em: relogio.agora() });
}

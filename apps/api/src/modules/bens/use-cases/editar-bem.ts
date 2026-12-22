import type { DadosDoBem } from "@gaveta/shared";
import type { Assinante } from "#/autoria/autoria.ts";
import type {
  Bem,
  BensRepository,
  RecusaDoBem,
} from "#/modules/bens/repository/bens-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface EditarBemDeps {
  bens: BensRepository;
  relogio: Relogio;
}

export function makeEditarBem({ bens, relogio }: EditarBemDeps) {
  /**
   * Deixa o Bem como os dados dizem, alterado agora por quem pede. `null`
   * quando o Bem não é da Casa; recusa o Cômodo que não é da Casa.
   */
  return ({
    casaId,
    bemId,
    autor,
    dados,
  }: {
    casaId: string;
    bemId: string;
    autor: Assinante;
    dados: DadosDoBem;
  }): Promise<Bem | RecusaDoBem | null> =>
    bens.forCasa(casaId).editar(bemId, dados, { por: autor, em: relogio.agora() });
}

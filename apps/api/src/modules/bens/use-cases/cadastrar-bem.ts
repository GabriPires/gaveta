import type { DadosDoBem } from "@gaveta/shared";
import type { Assinante } from "#/autoria/autoria.ts";
import type {
  Bem,
  BensRepository,
  RecusaDoBem,
} from "#/modules/bens/repository/bens-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface CadastrarBemDeps {
  bens: BensRepository;
  relogio: Relogio;
}

export function makeCadastrarBem({ bens, relogio }: CadastrarBemDeps) {
  /**
   * Cadastra um Bem sem Compra na Casa, criado agora por quem pede. Recusa o
   * Cômodo que não é da Casa.
   */
  return ({
    casaId,
    autor,
    dados,
  }: {
    casaId: string;
    autor: Assinante;
    dados: DadosDoBem;
  }): Promise<Bem | RecusaDoBem> =>
    bens.forCasa(casaId).cadastrar(dados, { por: autor, em: relogio.agora() });
}

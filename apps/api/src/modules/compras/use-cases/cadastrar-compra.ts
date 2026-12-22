import type { NovaCompra } from "@gaveta/shared";
import type { Assinante } from "#/autoria/autoria.ts";
import type { RecusaDoBem } from "#/modules/bens/repository/bens-repository.ts";
import type { Compra, ComprasRepository } from "#/modules/compras/repository/compras-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface CadastrarCompraDeps {
  compras: ComprasRepository;
  relogio: Relogio;
}

export function makeCadastrarCompra({ compras, relogio }: CadastrarCompraDeps) {
  /**
   * Cadastra a Compra e os Bens dela na Casa, criados agora por quem pede.
   * Recusa tudo quando o Cômodo de um dos Bens não é da Casa.
   */
  return ({
    casaId,
    autor,
    nova,
  }: {
    casaId: string;
    autor: Assinante;
    nova: NovaCompra;
  }): Promise<Compra | RecusaDoBem> =>
    compras.forCasa(casaId).cadastrar(nova, { por: autor, em: relogio.agora() });
}

import type { EdicaoDaCompra } from "@gaveta/shared";
import type { Assinante } from "#/autoria/autoria.ts";
import type {
  Compra,
  ComprasRepository,
  RecusaDaEdicao,
} from "#/modules/compras/repository/compras-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface EditarCompraDeps {
  compras: ComprasRepository;
  relogio: Relogio;
}

export function makeEditarCompra({ compras, relogio }: EditarCompraDeps) {
  /**
   * Deixa a Compra e os Bens dela como a edição diz, alterados agora por quem
   * pede. `null` quando a Compra não é da Casa; recusa tudo quando um dos Bens
   * não é mais da Compra ou o Cômodo de um deles não é da Casa.
   */
  return ({
    casaId,
    compraId,
    autor,
    edicao,
  }: {
    casaId: string;
    compraId: string;
    autor: Assinante;
    edicao: EdicaoDaCompra;
  }): Promise<Compra | RecusaDaEdicao | null> =>
    compras.forCasa(casaId).editar(compraId, edicao, { por: autor, em: relogio.agora() });
}

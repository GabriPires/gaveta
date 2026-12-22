import {
  type Compra,
  codigosDasCompras,
  compraSchema,
  type EdicaoDaCompra,
  type ExclusaoDaCompra,
  type NovaCompra,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

const comprasDa = (casaId: string) => `/casas/${encodeURIComponent(casaId)}/compras`;
const caminhoDaCompra = (casaId: string, compraId: string) =>
  `${comprasDa(casaId)}/${encodeURIComponent(compraId)}`;

/** A Compra com os Bens que vieram nela. */
export async function getCompra(casaId: string, compraId: string): Promise<Compra> {
  const response = await api.get(caminhoDaCompra(casaId, compraId));
  return compraSchema.parse(response.data);
}

/** Cadastra a Compra e os Bens dela, de uma vez. */
export async function cadastrarCompra(casaId: string, nova: NovaCompra): Promise<Compra> {
  const response = await api.post(comprasDa(casaId), nova);
  return compraSchema.parse(response.data);
}

/** Deixa a Compra e os Bens como a edição diz, e exclui os Bens que ela tirou. */
export async function editarCompra(
  casaId: string,
  compraId: string,
  edicao: EdicaoDaCompra,
): Promise<Compra> {
  const response = await api.put(caminhoDaCompra(casaId, compraId), edicao);
  return compraSchema.parse(response.data);
}

/** Exclui a Compra com os Bens dela, que são só os que a pessoa confirmou. */
export async function excluirCompra(
  casaId: string,
  compraId: string,
  exclusao: ExclusaoDaCompra,
): Promise<void> {
  await api.delete(caminhoDaCompra(casaId, compraId), { data: exclusao });
}

/** A Compra não existe nesta Casa: foi excluída por outro caminho. */
export function isCompraNaoEncontrada(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDasCompras.compraNaoEncontrada;
}

/** A Compra tem Bens que a confirmação de excluir não listou. */
export function isBensPorConfirmar(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDasCompras.bensPorConfirmar;
}

/** A edição deixaria a Compra sem Bem: os que ficariam foram excluídos por outro caminho. */
export function isCompraSemBem(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDasCompras.compraSemBem;
}

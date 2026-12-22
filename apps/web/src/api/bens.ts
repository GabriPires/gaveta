import {
  type Bem,
  bemSchema,
  codigosDosBens,
  type DadosDoBem,
  respostaBensSchema,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

const bensDa = (casaId: string) => `/casas/${encodeURIComponent(casaId)}/bens`;

/** Todos os Bens da Casa, pelo nome, em ordem alfabética. */
export async function getBens(casaId: string): Promise<Bem[]> {
  const response = await api.get(bensDa(casaId));
  return respostaBensSchema.parse(response.data).bens;
}

/** Cadastra um Bem sem Compra. */
export async function cadastrarBem(casaId: string, dados: DadosDoBem): Promise<Bem> {
  const response = await api.post(bensDa(casaId), dados);
  return bemSchema.parse(response.data);
}

/** Troca os dados do Bem pelos do formulário: o que ficou em branco deixa de existir. */
export async function editarBem(casaId: string, bemId: string, dados: DadosDoBem): Promise<Bem> {
  const response = await api.put(`${bensDa(casaId)}/${encodeURIComponent(bemId)}`, dados);
  return bemSchema.parse(response.data);
}

export async function excluirBem(casaId: string, bemId: string): Promise<void> {
  await api.delete(`${bensDa(casaId)}/${encodeURIComponent(bemId)}`);
}

/** O Bem não existe nesta Casa: foi excluído por outro caminho. */
export function isBemNaoEncontrado(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosBens.bemNaoEncontrado;
}

/** O Bem é o único da Compra dele, e só sai com ela. */
export function isUltimoBemDaCompra(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosBens.ultimoBemDaCompra;
}

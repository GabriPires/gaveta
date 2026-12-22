import {
  type Comodo,
  codigosDosComodos,
  comodoSchema,
  type NomeDoComodo,
  respostaComodosSchema,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

const comodosDa = (casaId: string) => `/casas/${encodeURIComponent(casaId)}/comodos`;

/** Os Cômodos da Casa, em ordem alfabética. */
export async function getComodos(casaId: string): Promise<Comodo[]> {
  const response = await api.get(comodosDa(casaId));
  return respostaComodosSchema.parse(response.data).comodos;
}

export async function criarComodo(casaId: string, novo: NomeDoComodo): Promise<Comodo> {
  const response = await api.post(comodosDa(casaId), novo);
  return comodoSchema.parse(response.data);
}

export async function renomearComodo(
  casaId: string,
  comodoId: string,
  novo: NomeDoComodo,
): Promise<Comodo> {
  const response = await api.put(`${comodosDa(casaId)}/${encodeURIComponent(comodoId)}`, novo);
  return comodoSchema.parse(response.data);
}

/** Remove o Cômodo. Os Bens dele continuam na Casa, sem Cômodo. */
export async function removerComodo(casaId: string, comodoId: string): Promise<void> {
  await api.delete(`${comodosDa(casaId)}/${encodeURIComponent(comodoId)}`);
}

/**
 * O Cômodo não existe nesta Casa: foi removido por outro caminho. Vale também
 * para o Cômodo escolhido no cadastro de um Bem.
 */
export function isComodoNaoEncontrado(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosComodos.comodoNaoEncontrado;
}

/** A Casa já tem um Cômodo com este nome, sem diferenciar maiúsculas. */
export function isComodoRepetido(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosComodos.comodoRepetido;
}

import {
  codigosDosMembros,
  type Membro,
  membroSchema,
  type NovoPapel,
  respostaMembrosSchema,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

const daCasa = (casaId: string) => `/casas/${encodeURIComponent(casaId)}`;
const doMembro = (casaId: string, usuarioId: string) =>
  `${daCasa(casaId)}/membros/${encodeURIComponent(usuarioId)}`;

/** Os Membros da Casa: os Administradores primeiro, cada grupo em ordem alfabética. */
export async function getMembros(casaId: string): Promise<Membro[]> {
  const response = await api.get(`${daCasa(casaId)}/membros`);
  return respostaMembrosSchema.parse(response.data).membros;
}

/** Promove o Membro a Administrador, ou o rebaixa. Só para o Administrador. */
export async function mudarPapel(
  casaId: string,
  usuarioId: string,
  novo: NovoPapel,
): Promise<Membro> {
  const response = await api.put(`${doMembro(casaId, usuarioId)}/papel`, novo);
  return membroSchema.parse(response.data);
}

/** Remove o Membro da Casa. Os registros que ele criou continuam nela. */
export async function removerMembro(casaId: string, usuarioId: string): Promise<void> {
  await api.delete(doMembro(casaId, usuarioId));
}

/** Tira da Casa o próprio Usuário da sessão. */
export async function sairDaCasa(casaId: string): Promise<void> {
  await api.delete(`${daCasa(casaId)}/participacao`);
}

/** O Usuário não é mais Membro desta Casa: saiu ou foi removido por outro caminho. */
export function isMembroNaoEncontrado(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosMembros.membroNaoEncontrado;
}

/** O pedido deixaria a Casa sem Administrador. */
export function isUltimoAdministrador(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDosMembros.ultimoAdministrador;
}

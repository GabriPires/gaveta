import {
  type Casa,
  casaSchema,
  codigosDasCasas,
  type DadosDaCasa,
  type ExclusaoDaCasa,
  type NovaCasa,
  type RespostaCasas,
  respostaCasasSchema,
} from "@gaveta/shared";
import { api, motivoDaRecusa } from "@/api/client";

/** As Casas do Usuário da sessão, pelo nome, e a última que ele usou. */
export async function getCasas(): Promise<RespostaCasas> {
  const response = await api.get("/casas");
  return respostaCasasSchema.parse(response.data);
}

/** A Casa, vista pelo Usuário. Falha com 404 se ela não existe ou se ele não é Membro dela. */
export async function getCasa(casaId: string): Promise<Casa> {
  const response = await api.get(`/casas/${encodeURIComponent(casaId)}`);
  return casaSchema.parse(response.data);
}

export async function criarCasa(nova: NovaCasa): Promise<Casa> {
  const response = await api.post("/casas", nova);
  return casaSchema.parse(response.data);
}

/** Troca o nome e o fuso da Casa. Só para o Administrador. */
export async function editarCasa(casaId: string, dados: DadosDaCasa): Promise<Casa> {
  const response = await api.put(`/casas/${encodeURIComponent(casaId)}`, dados);
  return casaSchema.parse(response.data);
}

/** Exclui a Casa com todos os registros dela. A API confere o nome digitado. */
export async function excluirCasa(casaId: string, pedido: ExclusaoDaCasa): Promise<void> {
  await api.delete(`/casas/${encodeURIComponent(casaId)}`, { data: pedido });
}

/** Guarda a Casa como a última usada, onde o Gaveta abre da próxima vez. */
export async function usarCasa(casaId: string): Promise<void> {
  await api.put(`/casas/${encodeURIComponent(casaId)}/uso`);
}

/** A Casa não existe, ou o Usuário não é Membro dela: a API não diferencia. */
export function isCasaNaoEncontrada(error: unknown): boolean {
  return motivoDaRecusa(error) === codigosDasCasas.casaNaoEncontrada;
}

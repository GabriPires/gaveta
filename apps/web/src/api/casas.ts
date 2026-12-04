import {
  type Casa,
  casaSchema,
  codigosDasCasas,
  type NovaCasa,
  type RespostaCasas,
  respostaCasasSchema,
} from "@gaveta/shared";
import axios from "axios";
import { z } from "zod";
import { api } from "@/api/client";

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

/** Guarda a Casa como a última usada, onde o Gaveta abre da próxima vez. */
export async function usarCasa(casaId: string): Promise<void> {
  await api.put(`/casas/${encodeURIComponent(casaId)}/uso`);
}

const erroSchema = z.object({ code: z.string() });

/** A Casa não existe, ou o Usuário não é Membro dela: a API não diferencia. */
export function isCasaNaoEncontrada(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === 404 &&
    erroSchema.safeParse(error.response.data).data?.code === codigosDasCasas.casaNaoEncontrada
  );
}

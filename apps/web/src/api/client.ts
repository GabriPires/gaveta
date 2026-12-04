import axios from "axios";
import { z } from "zod";

/** A instância única das chamadas à API. No desenvolvimento, o Vite repassa /api para ela. */
export const api = axios.create({ baseURL: "/api" });

const erroSchema = z.object({ code: z.string() });

/**
 * Por que a API recusou: o código do corpo da resposta (do Better Auth ou o
 * nosso, como `CADASTRO_SO_POR_CONVITE` e `CASA_NAO_ENCONTRADA`),
 * `MUITAS_TENTATIVAS` no limite de tentativas e `SEM_CONEXAO` quando a API não
 * respondeu.
 */
export function motivoDaRecusa(error: unknown): string {
  if (!axios.isAxiosError(error)) return "DESCONHECIDO";
  if (!error.response) return "SEM_CONEXAO";
  if (error.response.status === 429) return "MUITAS_TENTATIVAS";
  const corpo = erroSchema.safeParse(error.response.data);
  return corpo.success ? corpo.data.code : "DESCONHECIDO";
}

import { type Cadastro, type Entrada, respostaSessaoSchema, type Sessao } from "@gaveta/shared";
import axios from "axios";
import { z } from "zod";
import { api } from "@/api/client";

// As rotas do Better Auth (ADR 0008), com os nomes dele no corpo.

/** A sessão deste navegador, ou `null` sem sessão. */
export async function getSessao(): Promise<Sessao | null> {
  const response = await api.get("/auth/get-session");
  return respostaSessaoSchema.parse(response.data);
}

export async function entrar({ email, senha }: Entrada): Promise<void> {
  await api.post("/auth/sign-in/email", { email, password: senha });
}

export async function cadastrar({ nome, email, senha }: Cadastro): Promise<void> {
  await api.post("/auth/sign-up/email", { name: nome, email, password: senha });
}

/** Confirma o e-mail pelo token do link. Na primeira vez, a API já abre a sessão. */
export async function confirmarEmail(token: string): Promise<void> {
  await api.get("/auth/verify-email", { params: { token } });
}

export async function sair(): Promise<void> {
  await api.post("/auth/sign-out");
}

const erroSchema = z.object({ code: z.string() });

/**
 * Por que a API de acesso recusou: o código do Better Auth (ou o nosso, como
 * `CADASTRO_SO_POR_CONVITE`), `MUITAS_TENTATIVAS` no limite de tentativas e
 * `SEM_CONEXAO` quando a API não respondeu.
 */
export function motivoDaRecusa(error: unknown): string {
  if (!axios.isAxiosError(error)) return "DESCONHECIDO";
  if (!error.response) return "SEM_CONEXAO";
  if (error.response.status === 429) return "MUITAS_TENTATIVAS";
  const corpo = erroSchema.safeParse(error.response.data);
  return corpo.success ? corpo.data.code : "DESCONHECIDO";
}

import { type Cadastro, type Entrada, respostaSessaoSchema, type Sessao } from "@gaveta/shared";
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

/**
 * Cria o acesso. Com o token de um Convite pendente para o mesmo e-mail, a API
 * aceita o cadastro fora da Lista de permitidos e já dá o e-mail por confirmado.
 */
export async function cadastrar(
  { nome, email, senha }: Cadastro,
  tokenDoConvite?: string,
): Promise<void> {
  await api.post("/auth/sign-up/email", { name: nome, email, password: senha, tokenDoConvite });
}

/** Confirma o e-mail pelo token do link. Na primeira vez, a API já abre a sessão. */
export async function confirmarEmail(token: string): Promise<void> {
  await api.get("/auth/verify-email", { params: { token } });
}

export async function sair(): Promise<void> {
  await api.post("/auth/sign-out");
}

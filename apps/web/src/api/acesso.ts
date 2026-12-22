import {
  type Cadastro,
  type Entrada,
  type ExclusaoDoAcesso,
  type NovaSenha,
  type PedidoDeNovaSenha,
  type RespostaExclusaoDoAcesso,
  respostaExclusaoDoAcessoSchema,
  respostaSessaoSchema,
  type Sessao,
  type TrocaDeSenha,
} from "@gaveta/shared";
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

/** "Esqueci a senha": a API responde igual, exista o e-mail ou não. */
export async function pedirNovaSenha({ email }: PedidoDeNovaSenha): Promise<void> {
  await api.post("/auth/request-password-reset", { email });
}

/** Cria a nova senha pelo token do link do e-mail. A API encerra as sessões do Usuário. */
export async function criarNovaSenha({
  token,
  senhaNova,
}: { token: string } & Pick<NovaSenha, "senhaNova">): Promise<void> {
  await api.post("/auth/reset-password", { token, newPassword: senhaNova });
}

/**
 * Troca a senha de quem está com a sessão aberta. A API encerra as sessões dos
 * outros aparelhos e renova o cookie deste.
 */
export async function trocarSenha({
  senhaAtual,
  senhaNova,
}: Pick<TrocaDeSenha, "senhaAtual" | "senhaNova">): Promise<void> {
  await api.post("/auth/change-password", { currentPassword: senhaAtual, newPassword: senhaNova });
}

/** O que a exclusão do acesso faria com cada Casa do Usuário da sessão. */
export async function getExclusaoDoAcesso(): Promise<RespostaExclusaoDoAcesso> {
  const response = await api.get("/acesso/exclusao");
  return respostaExclusaoDoAcessoSchema.parse(response.data);
}

/** Exclui o acesso com a senha, e junto as Casas confirmadas em que só o Usuário está. */
export async function excluirAcesso(pedido: ExclusaoDoAcesso): Promise<void> {
  await api.post("/auth/excluir-acesso", pedido);
}

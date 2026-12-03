import { expect } from "vitest";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de acesso dos testes pela fronteira HTTP. */

export const senhaDeTeste = "senha-de-teste-123";

export interface NovoUsuario {
  nome: string;
  email: string;
  senha?: string;
}

export function cadastrar(testApp: TestApp, { nome, email, senha = senhaDeTeste }: NovoUsuario) {
  return testApp.app.inject({
    method: "POST",
    url: "/api/auth/sign-up/email",
    payload: { name: nome, email, password: senha },
  });
}

/** O link do último e-mail de confirmação enviado para `email`. */
export function linkDeConfirmacao(testApp: TestApp, email: string): URL {
  const ultimo = testApp.envioDeEmail.enviados.findLast((enviado) => enviado.para === email);
  expect(ultimo?.assunto).toBe("Confirme o seu e-mail no Gaveta");
  const link = ultimo?.texto.match(/https?:\/\/\S+/)?.[0];
  if (!link) throw new Error(`O e-mail para ${email} não tem link.`);
  return new URL(link);
}

/** Abre o link de confirmação como a tela de confirmação do web faz: chamando a API com o token. */
export function confirmarEmail(testApp: TestApp, link: URL) {
  return testApp.app.inject({
    method: "GET",
    url: "/api/auth/verify-email",
    query: { token: link.searchParams.get("token") ?? "" },
  });
}

export function entrar(testApp: TestApp, email: string, senha = senhaDeTeste) {
  return testApp.app.inject({
    method: "POST",
    url: "/api/auth/sign-in/email",
    headers: { origin: testApp.baseUrl },
    payload: { email, password: senha },
  });
}

type Resposta = Awaited<ReturnType<TestApp["app"]["inject"]>>;

/** O cookie de sessão que a resposta deixou, pronto para mandar na próxima requisição. */
export function cookieDeSessao(response: Resposta): Record<string, string> {
  const cookie = response.cookies.find((c) => c.name.endsWith("session_token"));
  if (!cookie) throw new Error("A resposta não deixou o cookie de sessão.");
  return { [cookie.name]: cookie.value };
}

/** O Usuário da sessão do cookie, ou `null` sem sessão. */
export async function usuarioDaSessao(testApp: TestApp, cookies: Record<string, string>) {
  const response = await testApp.app.inject({
    method: "GET",
    url: "/api/auth/get-session",
    cookies,
  });
  expect(response.statusCode).toBe(200);
  const corpo = response.json<{ user: { email: string; name: string } } | null>();
  return corpo?.user ?? null;
}

/** Um Usuário na Lista de permitidos, cadastrado e com o e-mail confirmado, já com uma sessão. */
export async function criarUsuarioConfirmado(testApp: TestApp, usuario: NovoUsuario) {
  await testApp.listaDePermitidos.adicionar(usuario.email);
  expect((await cadastrar(testApp, usuario)).statusCode).toBe(200);
  const confirmacao = await confirmarEmail(testApp, linkDeConfirmacao(testApp, usuario.email));
  expect(confirmacao.statusCode).toBe(200);
  return { cookies: cookieDeSessao(confirmacao) };
}

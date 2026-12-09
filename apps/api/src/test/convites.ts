import { expect } from "vitest";
import type { EnvioDeEmailEmMemoria } from "#/email/envio-de-email-em-memoria.ts";
import { cookieDeSessao, entrar, type NovoUsuario, senhaDeTeste } from "#/test/acesso.ts";
import { criarUsuarioComCasa } from "#/test/casas.ts";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Convite dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;

export function convidar(testApp: TestApp, cookies: Cookies, casaId: string, email: string) {
  return testApp.app.inject({
    method: "POST",
    url: `/api/casas/${casaId}/convites`,
    cookies,
    payload: { email },
  });
}

export function listarConvites(testApp: TestApp, cookies: Cookies, casaId: string) {
  return testApp.app.inject({ method: "GET", url: `/api/casas/${casaId}/convites`, cookies });
}

export function reenviarConvite(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  conviteId: string,
) {
  return testApp.app.inject({
    method: "POST",
    url: `/api/casas/${casaId}/convites/${conviteId}/reenvio`,
    cookies,
  });
}

export function cancelarConvite(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  conviteId: string,
) {
  return testApp.app.inject({
    method: "DELETE",
    url: `/api/casas/${casaId}/convites/${conviteId}`,
    cookies,
  });
}

/** O link do último e-mail de Convite enviado para `email`. */
export function linkDoConvite(
  { envioDeEmail }: { envioDeEmail: EnvioDeEmailEmMemoria },
  email: string,
): URL {
  const ultimo = envioDeEmail.enviados.findLast(
    (enviado) => enviado.para === email && enviado.assunto.includes("Convite"),
  );
  const link = ultimo?.texto.match(/https?:\/\/\S+/)?.[0];
  if (!link) throw new Error(`Nenhum e-mail de Convite com link para ${email}.`);
  return new URL(link);
}

/** O token do link do Convite, como a tela do link lê. */
export function tokenDoLink(link: URL): string {
  const token = link.searchParams.get("token");
  if (!token) throw new Error(`O link ${link} não tem token.`);
  return token;
}

/** Abre o link sem sessão, como a tela do Convite faz. */
export function verConvite(testApp: TestApp, token: string) {
  return testApp.app.inject({ method: "GET", url: `/api/convites/${encodeURIComponent(token)}` });
}

export function aceitarConvite(testApp: TestApp, cookies: Cookies, token: string) {
  return testApp.app.inject({
    method: "POST",
    url: `/api/convites/${encodeURIComponent(token)}/aceite`,
    cookies,
  });
}

/** Cria o acesso pela tela do Convite: o cadastro do Better Auth, com o token junto. */
export function cadastrarPeloConvite(
  testApp: TestApp,
  token: string,
  { nome, email, senha = senhaDeTeste }: NovoUsuario,
) {
  return testApp.app.inject({
    method: "POST",
    url: "/api/auth/sign-up/email",
    payload: { name: nome, email, password: senha, tokenDoConvite: token },
  });
}

/**
 * Um Membro da Casa, pelo caminho inteiro: o Administrador convida, a pessoa
 * cria o acesso pelo link, entra e aceita. Devolve a sessão dela.
 */
export async function criarMembro(
  testApp: TestApp,
  administrador: { cookies: Cookies; casaId: string },
  usuario: NovoUsuario,
) {
  const convite = await convidar(
    testApp,
    administrador.cookies,
    administrador.casaId,
    usuario.email,
  );
  expect(convite.statusCode).toBe(201);
  const token = tokenDoLink(linkDoConvite(testApp, usuario.email));
  expect((await cadastrarPeloConvite(testApp, token, usuario)).statusCode).toBe(200);
  const cookies = cookieDeSessao(await entrar(testApp, usuario.email, usuario.senha));
  expect((await aceitarConvite(testApp, cookies, token)).statusCode).toBe(200);
  return { cookies };
}

export const ana = { nome: "Ana Teste", email: "ana@exemplo.com" };
export const bruno = { nome: "Bruno Teste", email: "bruno@exemplo.com" };

/**
 * A Ana, com a Casa da Praia, convida o Bruno. Devolve a sessão e a Casa dela,
 * o id do Convite e o token do link que ele recebeu.
 */
export async function anaConvidaOBruno(testApp: TestApp) {
  const daAna = await criarUsuarioComCasa(testApp, ana);
  const response = await convidar(testApp, daAna.cookies, daAna.casaId, bruno.email);
  expect(response.statusCode).toBe(201);
  const token = tokenDoLink(linkDoConvite(testApp, bruno.email));
  return { ...daAna, token, conviteId: response.json<{ id: string }>().id };
}

import { codigosDasCasas } from "@gaveta/shared";
import { expect } from "vitest";
import { criarUsuarioConfirmado, type NovoUsuario } from "#/test/acesso.ts";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Casa dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;
type Resposta = Awaited<ReturnType<TestApp["app"]["inject"]>>;

export function criarCasa(testApp: TestApp, cookies: Cookies, nome: string) {
  return testApp.app.inject({ method: "POST", url: "/api/casas", cookies, payload: { nome } });
}

export function verCasa(testApp: TestApp, cookies: Cookies, casaId: string) {
  return testApp.app.inject({ method: "GET", url: `/api/casas/${casaId}`, cookies });
}

export function listarCasas(testApp: TestApp, cookies: Cookies) {
  return testApp.app.inject({ method: "GET", url: "/api/casas", cookies });
}

export function editarCasa(testApp: TestApp, cookies: Cookies, casaId: string, dados: object) {
  return testApp.app.inject({
    method: "PUT",
    url: `/api/casas/${casaId}`,
    cookies,
    payload: dados,
  });
}

/** Exclui a Casa, com o nome digitado para confirmar. */
export function excluirCasa(testApp: TestApp, cookies: Cookies, casaId: string, nome: string) {
  return testApp.app.inject({
    method: "DELETE",
    url: `/api/casas/${casaId}`,
    cookies,
    payload: { nome },
  });
}

/**
 * Um Usuário confirmado, já com uma sessão e com uma Casa de que é o
 * Administrador. O ponto de partida dos testes de registros de uma Casa.
 */
export async function criarUsuarioComCasa(
  testApp: TestApp,
  usuario: NovoUsuario,
  nomeDaCasa = "Casa da Praia",
) {
  const { cookies } = await criarUsuarioConfirmado(testApp, usuario);
  const response = await criarCasa(testApp, cookies, nomeDaCasa);
  expect(response.statusCode).toBe(201);
  return { cookies, casaId: response.json<{ id: string }>().id };
}

/**
 * Duas Casas de pessoas diferentes, cada uma com o seu Administrador: para os
 * testes de que uma Casa não enxerga nem altera os registros da outra (ADR 0007).
 */
export async function criarCasasVizinhas(testApp: TestApp) {
  const ana = await criarUsuarioComCasa(
    testApp,
    { nome: "Ana Teste", email: "ana@exemplo.com" },
    "Casa da Praia",
  );
  const bruno = await criarUsuarioComCasa(
    testApp,
    { nome: "Bruno Teste", email: "bruno@exemplo.com" },
    "Apartamento",
  );
  return { ana, bruno };
}

/** A resposta de uma Casa que não existe, a mesma que recebe quem não é Membro dela. */
export function expectCasaNaoEncontrada(response: Resposta) {
  expect(response.statusCode).toBe(404);
  expect(response.json()).toEqual({
    code: codigosDasCasas.casaNaoEncontrada,
    message: "Casa não encontrada.",
  });
}

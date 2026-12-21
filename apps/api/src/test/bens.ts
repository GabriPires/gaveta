import { expect } from "vitest";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Bem dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;

const bensDa = (casaId: string) => `/api/casas/${casaId}/bens`;

export function cadastrarBem(testApp: TestApp, cookies: Cookies, casaId: string, dados: object) {
  return testApp.app.inject({ method: "POST", url: bensDa(casaId), cookies, payload: dados });
}

export function listarBens(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  query: Record<string, string> = {},
) {
  return testApp.app.inject({ method: "GET", url: bensDa(casaId), cookies, query });
}

export function verBem(testApp: TestApp, cookies: Cookies, casaId: string, bemId: string) {
  return testApp.app.inject({ method: "GET", url: `${bensDa(casaId)}/${bemId}`, cookies });
}

export function editarBem(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  bemId: string,
  dados: object,
) {
  return testApp.app.inject({
    method: "PUT",
    url: `${bensDa(casaId)}/${bemId}`,
    cookies,
    payload: dados,
  });
}

export function excluirBem(testApp: TestApp, cookies: Cookies, casaId: string, bemId: string) {
  return testApp.app.inject({ method: "DELETE", url: `${bensDa(casaId)}/${bemId}`, cookies });
}

/** Cadastra o Bem, conferindo que foi cadastrado, e devolve o id dele. */
export async function bemCadastrado(
  testApp: TestApp,
  dono: { cookies: Cookies; casaId: string },
  dados: object,
): Promise<string> {
  const response = await cadastrarBem(testApp, dono.cookies, dono.casaId, dados);
  expect(response.statusCode).toBe(201);
  return response.json<{ id: string }>().id;
}

/** Os nomes dos Bens da lista, na ordem em que vieram. */
export async function nomesDosBens(
  testApp: TestApp,
  dono: { cookies: Cookies; casaId: string },
  query: Record<string, string> = {},
): Promise<string[]> {
  const response = await listarBens(testApp, dono.cookies, dono.casaId, query);
  expect(response.statusCode).toBe(200);
  return response.json<{ bens: { nome: string }[] }>().bens.map((bem) => bem.nome);
}

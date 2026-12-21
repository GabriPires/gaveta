import { expect } from "vitest";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Cômodo dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;

const comodosDa = (casaId: string) => `/api/casas/${casaId}/comodos`;

export function criarComodo(testApp: TestApp, cookies: Cookies, casaId: string, nome: string) {
  return testApp.app.inject({ method: "POST", url: comodosDa(casaId), cookies, payload: { nome } });
}

export function listarComodos(testApp: TestApp, cookies: Cookies, casaId: string) {
  return testApp.app.inject({ method: "GET", url: comodosDa(casaId), cookies });
}

export function renomearComodo(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  comodoId: string,
  nome: string,
) {
  return testApp.app.inject({
    method: "PUT",
    url: `${comodosDa(casaId)}/${comodoId}`,
    cookies,
    payload: { nome },
  });
}

export function removerComodo(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  comodoId: string,
) {
  return testApp.app.inject({ method: "DELETE", url: `${comodosDa(casaId)}/${comodoId}`, cookies });
}

/** Cria o Cômodo, conferindo que foi criado, e devolve o id dele. */
export async function comodoCriado(
  testApp: TestApp,
  dono: { cookies: Cookies; casaId: string },
  nome: string,
): Promise<string> {
  const response = await criarComodo(testApp, dono.cookies, dono.casaId, nome);
  expect(response.statusCode).toBe(201);
  return response.json<{ id: string }>().id;
}

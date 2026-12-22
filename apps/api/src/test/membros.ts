import { expect } from "vitest";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Membro dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;

const membrosDa = (casaId: string) => `/api/casas/${casaId}/membros`;

export function listarMembros(testApp: TestApp, cookies: Cookies, casaId: string) {
  return testApp.app.inject({ method: "GET", url: membrosDa(casaId), cookies });
}

export function mudarPapel(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  usuarioId: string,
  papel: string,
) {
  return testApp.app.inject({
    method: "PUT",
    url: `${membrosDa(casaId)}/${usuarioId}/papel`,
    cookies,
    payload: { papel },
  });
}

export function removerMembro(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  usuarioId: string,
) {
  return testApp.app.inject({
    method: "DELETE",
    url: `${membrosDa(casaId)}/${usuarioId}`,
    cookies,
  });
}

/** Sai da Casa: o Membro da sessão encerra a própria participação. */
export function sairDaCasa(testApp: TestApp, cookies: Cookies, casaId: string) {
  return testApp.app.inject({
    method: "DELETE",
    url: `/api/casas/${casaId}/participacao`,
    cookies,
  });
}

interface MembroDaLista {
  usuarioId: string;
  nome: string;
  email: string;
  papel: string;
}

/** O id do Usuário com o e-mail, achado na lista de Membros da Casa. */
export async function idDoMembro(
  testApp: TestApp,
  quemVe: { cookies: Cookies; casaId: string },
  email: string,
): Promise<string> {
  const response = await listarMembros(testApp, quemVe.cookies, quemVe.casaId);
  const membro = response
    .json<{ membros: MembroDaLista[] }>()
    .membros.find((m) => m.email === email);
  if (!membro) throw new Error(`Nenhum Membro com o e-mail ${email}.`);
  return membro.usuarioId;
}

/** O papel de cada Membro pelo nome, como quem pede vê. */
export async function papeisDosMembros(
  testApp: TestApp,
  quemVe: { cookies: Cookies; casaId: string },
): Promise<Record<string, string>> {
  const response = await listarMembros(testApp, quemVe.cookies, quemVe.casaId);
  expect(response.statusCode).toBe(200);
  return Object.fromEntries(
    response.json<{ membros: MembroDaLista[] }>().membros.map((m) => [m.nome, m.papel]),
  );
}

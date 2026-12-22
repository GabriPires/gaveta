import { expect } from "vitest";
import type { TestApp } from "#/test/test-app.ts";

/** Os auxiliares de Compra dos testes pela fronteira HTTP. */

type Cookies = Record<string, string>;

const comprasDa = (casaId: string) => `/api/casas/${casaId}/compras`;

/** Uma Compra fictícia de um fogão, à vista. */
export const compraDoFogao = {
  loja: "Loja Exemplo",
  data: "2026-03-07",
  valorTotal: 128_990,
  formaDePagamento: "a-vista",
  parcelas: 1,
  bens: [{ nome: "Fogão" }],
};

export function cadastrarCompra(testApp: TestApp, cookies: Cookies, casaId: string, dados: object) {
  return testApp.app.inject({ method: "POST", url: comprasDa(casaId), cookies, payload: dados });
}

export function verCompra(testApp: TestApp, cookies: Cookies, casaId: string, compraId: string) {
  return testApp.app.inject({ method: "GET", url: `${comprasDa(casaId)}/${compraId}`, cookies });
}

export function editarCompra(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  compraId: string,
  dados: object,
) {
  return testApp.app.inject({
    method: "PUT",
    url: `${comprasDa(casaId)}/${compraId}`,
    cookies,
    payload: dados,
  });
}

/** Exclui a Compra, com os Bens que a confirmação listou. */
export function excluirCompra(
  testApp: TestApp,
  cookies: Cookies,
  casaId: string,
  compraId: string,
  bensConfirmados: string[],
) {
  return testApp.app.inject({
    method: "DELETE",
    url: `${comprasDa(casaId)}/${compraId}`,
    cookies,
    payload: { bensConfirmados },
  });
}

interface CompraCadastrada {
  id: string;
  bens: { id: string; nome: string }[];
}

/**
 * Cadastra a Compra, conferindo que foi cadastrada, e devolve o id dela e, pelo
 * nome, o de cada Bem.
 */
export async function compraCadastrada(
  testApp: TestApp,
  dono: { cookies: Cookies; casaId: string },
  dados: object = compraDoFogao,
): Promise<{ id: string; idDoBem: (nome: string) => string }> {
  const response = await cadastrarCompra(testApp, dono.cookies, dono.casaId, dados);
  expect(response.statusCode).toBe(201);
  const { id, bens } = response.json<CompraCadastrada>();
  const idDoBem = (nome: string) => {
    const bem = bens.find((b) => b.nome === nome);
    if (!bem) throw new Error(`A Compra não tem o Bem ${nome}.`);
    return bem.id;
  };
  return { id, idDoBem };
}

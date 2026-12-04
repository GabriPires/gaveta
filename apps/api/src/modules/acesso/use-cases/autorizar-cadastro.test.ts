import { describe, expect, test } from "vitest";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";
import { makeAutorizarCadastro } from "#/modules/acesso/use-cases/autorizar-cadastro.ts";

describe("autorizarCadastro", () => {
  test("deve autorizar o e-mail da Lista de permitidos, escrito de qualquer jeito", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();
    await listaDePermitidos.adicionar("ana@exemplo.com");

    expect(await makeAutorizarCadastro({ listaDePermitidos })(" ANA@exemplo.com ")).toBe(true);
  });

  test("deve recusar o e-mail fora da Lista de permitidos", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();
    await listaDePermitidos.adicionar("ana@exemplo.com");

    expect(await makeAutorizarCadastro({ listaDePermitidos })("bruno@exemplo.com")).toBe(false);
  });
});

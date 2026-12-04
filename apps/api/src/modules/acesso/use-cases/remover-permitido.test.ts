import { describe, expect, test } from "vitest";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";
import { makeRemoverPermitido } from "#/modules/acesso/use-cases/remover-permitido.ts";

describe("removerPermitido", () => {
  test("deve remover o e-mail escrito com maiúsculas e espaços", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();
    await listaDePermitidos.adicionar("ana@exemplo.com");

    const resultado = await makeRemoverPermitido({ listaDePermitidos })(" Ana@Exemplo.com");

    expect(resultado).toEqual({ email: "ana@exemplo.com", removido: true });
    expect(await listaDePermitidos.listar()).toEqual([]);
  });

  test("deve dizer que o e-mail não estava na lista", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();

    expect(await makeRemoverPermitido({ listaDePermitidos })("ana@exemplo.com")).toEqual({
      email: "ana@exemplo.com",
      removido: false,
    });
  });
});

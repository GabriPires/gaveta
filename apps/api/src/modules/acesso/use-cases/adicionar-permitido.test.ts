import { describe, expect, test } from "vitest";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";
import {
  EmailInvalidoError,
  makeAdicionarPermitido,
} from "#/modules/acesso/use-cases/adicionar-permitido.ts";

describe("adicionarPermitido", () => {
  test("deve guardar o e-mail sem espaços e em minúsculas", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();

    const resultado = await makeAdicionarPermitido({ listaDePermitidos })("  Ana@Exemplo.COM ");

    expect(resultado).toEqual({ email: "ana@exemplo.com", adicionado: true });
    expect(await listaDePermitidos.listar()).toEqual(["ana@exemplo.com"]);
  });

  test("deve dizer que o e-mail já estava na lista, mesmo escrito de outro jeito", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();
    const adicionar = makeAdicionarPermitido({ listaDePermitidos });
    await adicionar("ana@exemplo.com");

    expect(await adicionar("ANA@exemplo.com")).toEqual({
      email: "ana@exemplo.com",
      adicionado: false,
    });
  });

  test("deve recusar o que não é e-mail, sem mexer na lista", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();

    await expect(makeAdicionarPermitido({ listaDePermitidos })("ana.exemplo.com")).rejects.toThrow(
      EmailInvalidoError,
    );
    expect(await listaDePermitidos.listar()).toEqual([]);
  });
});

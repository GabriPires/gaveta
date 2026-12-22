import { describe, expect, test } from "vitest";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";
import { makeListarPermitidos } from "#/modules/acesso/use-cases/listar-permitidos.ts";

describe("listarPermitidos", () => {
  test("deve listar os e-mails em ordem alfabética", async () => {
    const listaDePermitidos = createListaDePermitidosEmMemoria();
    for (const email of ["carla@exemplo.com", "ana@exemplo.com", "bruno@exemplo.com"]) {
      await listaDePermitidos.adicionar(email);
    }

    expect(await makeListarPermitidos({ listaDePermitidos })()).toEqual([
      "ana@exemplo.com",
      "bruno@exemplo.com",
      "carla@exemplo.com",
    ]);
  });
});

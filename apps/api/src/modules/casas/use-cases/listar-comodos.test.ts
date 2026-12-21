import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";
import { makeListarComodos } from "#/modules/casas/use-cases/listar-comodos.ts";

const assinatura = {
  por: { id: "usuario-ana", nome: "Ana Teste" },
  em: Temporal.Instant.from("2026-03-10T12:00:00Z"),
};

describe("listarComodos", () => {
  test("deve listar os Cômodos pelo nome, como se lê em português, sem separar acentos e maiúsculas", async () => {
    const comodos = createComodosEmMemoria(createBancoEmMemoria());
    const daCasa = comodos.forCasa("casa-da-praia");
    for (const nome of ["Escritório", "banheiro", "Cozinha", "Área de serviço"]) {
      await daCasa.criar(nome, assinatura);
    }

    const lista = await makeListarComodos({ comodos })("casa-da-praia");

    expect(lista.map((comodo) => comodo.nome)).toEqual([
      "Área de serviço",
      "banheiro",
      "Cozinha",
      "Escritório",
    ]);
  });
});

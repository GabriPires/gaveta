import { describe, expect, test } from "vitest";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { makeCriarCasa } from "#/modules/casas/use-cases/criar-casa.ts";
import { makeListarCasas } from "#/modules/casas/use-cases/listar-casas.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

describe("listarCasas", () => {
  test("deve listar as Casas do Usuário pelo nome, sem ligar para acentos e maiúsculas", async () => {
    const casas = createCasasEmMemoria();
    const criarCasa = makeCriarCasa({ casas, relogio: createRelogioFixo("2026-03-10T12:00:00Z") });
    for (const nome of ["Sítio", "apartamento", "Casa da Praia", "Água Branca"]) {
      await criarCasa({ nome, usuarioId: "usuario-ana" });
    }
    await criarCasa({ nome: "Casa do Bruno", usuarioId: "usuario-bruno" });

    const { casas: daAna } = await makeListarCasas({ casas })("usuario-ana");

    expect(daAna.map((casa) => casa.nome)).toEqual([
      "Água Branca",
      "apartamento",
      "Casa da Praia",
      "Sítio",
    ]);
  });

  test("deve dizer qual foi a última Casa usada", async () => {
    const casas = createCasasEmMemoria();
    const criarCasa = makeCriarCasa({ casas, relogio: createRelogioFixo("2026-03-10T12:00:00Z") });
    const praia = await criarCasa({ nome: "Casa da Praia", usuarioId: "usuario-ana" });
    await criarCasa({ nome: "Apartamento", usuarioId: "usuario-ana" });
    await casas.forCasa(praia.id).usar("usuario-ana");

    expect((await makeListarCasas({ casas })("usuario-ana")).ultimaCasaId).toBe(praia.id);
  });
});

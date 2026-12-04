import { describe, expect, test } from "vitest";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { makeCriarCasa } from "#/modules/casas/use-cases/criar-casa.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

describe("criarCasa", () => {
  test("deve fazer de quem cria o Administrador, com o fuso de São Paulo", async () => {
    const casas = createCasasEmMemoria();
    const criarCasa = makeCriarCasa({ casas, relogio: createRelogioFixo("2026-03-10T12:00:00Z") });

    const casa = await criarCasa({ nome: "Casa da Praia", usuarioId: "usuario-ana" });

    expect(casa).toEqual({
      id: expect.any(String),
      nome: "Casa da Praia",
      fuso: "America/Sao_Paulo",
      papel: "administrador",
    });
    expect(await casas.forCasa(casa.id).doMembro("usuario-ana")).toEqual(casa);
  });

  test("deve abrir o Gaveta na Casa recém-criada", async () => {
    const casas = createCasasEmMemoria();
    const criarCasa = makeCriarCasa({ casas, relogio: createRelogioFixo("2026-03-10T12:00:00Z") });
    await criarCasa({ nome: "Casa da Praia", usuarioId: "usuario-ana" });

    const apartamento = await criarCasa({ nome: "Apartamento", usuarioId: "usuario-ana" });

    expect((await casas.doUsuario("usuario-ana")).ultimaCasaId).toBe(apartamento.id);
  });
});

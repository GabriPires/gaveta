import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";
import { makeCriarComodo } from "#/modules/casas/use-cases/criar-comodo.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };

describe("criarComodo", () => {
  test("deve criar o Cômodo agora, com quem pediu na autoria", async () => {
    const comodos = createComodosEmMemoria(createBancoEmMemoria());
    const criarComodo = makeCriarComodo({
      comodos,
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });

    const cozinha = await criarComodo({ casaId: "casa-da-praia", autor: ana, nome: "Cozinha" });

    const agora = Temporal.Instant.from("2026-03-10T12:00:00Z");
    expect(cozinha).toEqual({
      id: expect.any(String),
      nome: "Cozinha",
      autoria: { criadoPor: ana, criadoEm: agora, alteradoPor: ana, alteradoEm: agora },
    });
    expect(await comodos.forCasa("casa-da-praia").todos()).toEqual([cozinha]);
  });

  test("deve recusar o nome que a Casa já tem", async () => {
    const comodos = createComodosEmMemoria(createBancoEmMemoria());
    const criarComodo = makeCriarComodo({
      comodos,
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });
    await criarComodo({ casaId: "casa-da-praia", autor: ana, nome: "Cozinha" });

    expect(await criarComodo({ casaId: "casa-da-praia", autor: ana, nome: "cozinha" })).toBe(
      "comodo-repetido",
    );
  });
});

import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";
import { makeCriarComodo } from "#/modules/casas/use-cases/criar-comodo.ts";
import { makeRenomearComodo } from "#/modules/casas/use-cases/renomear-comodo.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };
const bruno = { id: "usuario-bruno", nome: "Bruno Teste" };

describe("renomearComodo", () => {
  test("deve gravar quem renomeou e quando, sem mudar quem criou", async () => {
    const comodos = createComodosEmMemoria(createBancoEmMemoria());
    const relogio = createRelogioFixo("2026-03-10T12:00:00Z");
    const cozinha = await makeCriarComodo({ comodos, relogio })({
      casaId: "casa-da-praia",
      autor: ana,
      nome: "Cozinha",
    });
    if (typeof cozinha === "string") throw new Error(cozinha);
    relogio.avancar({ hours: 26 });

    const copa = await makeRenomearComodo({ comodos, relogio })({
      casaId: "casa-da-praia",
      comodoId: cozinha.id,
      autor: bruno,
      nome: "Copa",
    });

    expect(copa).toEqual({
      id: cozinha.id,
      nome: "Copa",
      autoria: {
        criadoPor: ana,
        criadoEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
        alteradoPor: bruno,
        alteradoEm: Temporal.Instant.from("2026-03-11T14:00:00Z"),
      },
    });
  });

  test("deve responder que não achou o Cômodo de outra Casa", async () => {
    const comodos = createComodosEmMemoria(createBancoEmMemoria());
    const relogio = createRelogioFixo("2026-03-10T12:00:00Z");
    const cozinha = await makeCriarComodo({ comodos, relogio })({
      casaId: "casa-da-praia",
      autor: ana,
      nome: "Cozinha",
    });
    if (typeof cozinha === "string") throw new Error(cozinha);

    const renomeado = await makeRenomearComodo({ comodos, relogio })({
      casaId: "apartamento",
      comodoId: cozinha.id,
      autor: bruno,
      nome: "Garagem",
    });

    expect(renomeado).toBeNull();
  });
});

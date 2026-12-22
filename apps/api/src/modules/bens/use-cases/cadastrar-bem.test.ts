import { describe, expect, test } from "vitest";
import { createBensEmMemoria } from "#/modules/bens/repository/bens-em-memoria.ts";
import { makeCadastrarBem } from "#/modules/bens/use-cases/cadastrar-bem.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };
const dados = {
  nome: "Geladeira",
  marca: "Frigel",
  modelo: null,
  numeroDeSerie: null,
  comodoId: null,
  valor: 349_900,
};

describe("cadastrarBem", () => {
  test("deve cadastrar o Bem agora, com quem pediu na autoria", async () => {
    const bens = createBensEmMemoria(createBancoEmMemoria());
    const cadastrarBem = makeCadastrarBem({
      bens,
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });

    const geladeira = await cadastrarBem({ casaId: "casa-da-praia", autor: ana, dados });

    const agora = Temporal.Instant.from("2026-03-10T12:00:00Z");
    expect(geladeira).toEqual({
      id: expect.any(String),
      nome: "Geladeira",
      marca: "Frigel",
      modelo: null,
      numeroDeSerie: null,
      comodo: null,
      valor: 349_900,
      autoria: { criadoPor: ana, criadoEm: agora, alteradoPor: ana, alteradoEm: agora },
    });
  });

  test("deve recusar o Cômodo que não é da Casa", async () => {
    const cadastrarBem = makeCadastrarBem({
      bens: createBensEmMemoria(createBancoEmMemoria()),
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });

    const recusa = await cadastrarBem({
      casaId: "casa-da-praia",
      autor: ana,
      dados: { ...dados, comodoId: "0b7d4e2a-5c6f-4a1b-8e9d-3f2a1c0b9e8d" },
    });

    expect(recusa).toBe("comodo-nao-encontrado");
  });
});

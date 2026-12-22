import type { NovaCompra } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/db/banco-em-memoria.ts";
import { createComprasEmMemoria } from "#/modules/compras/repository/compras-em-memoria.ts";
import { makeCadastrarCompra } from "#/modules/compras/use-cases/cadastrar-compra.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };
const fogao = {
  nome: "Fogão",
  marca: null,
  modelo: null,
  numeroDeSerie: null,
  comodoId: null,
  valor: null,
};
const nova: NovaCompra = {
  loja: "Loja Exemplo",
  data: "2026-03-07",
  valorTotal: 128_990,
  formaDePagamento: "a-vista",
  parcelas: 1,
  bens: [fogao],
};

describe("cadastrarCompra", () => {
  test("deve cadastrar a Compra e os Bens agora, com quem pediu na autoria", async () => {
    const cadastrarCompra = makeCadastrarCompra({
      compras: createComprasEmMemoria(createBancoEmMemoria()),
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });

    const compra = await cadastrarCompra({ casaId: "casa-da-praia", autor: ana, nova });

    const agora = Temporal.Instant.from("2026-03-10T12:00:00Z");
    const autoria = { criadoPor: ana, criadoEm: agora, alteradoPor: ana, alteradoEm: agora };
    expect(compra).toMatchObject({
      loja: "Loja Exemplo",
      autoria,
      bens: [{ nome: "Fogão", autoria }],
    });
  });

  test("deve recusar o Bem num Cômodo que não é da Casa, sem cadastrar a Compra nem os outros Bens", async () => {
    const banco = createBancoEmMemoria();
    const cadastrarCompra = makeCadastrarCompra({
      compras: createComprasEmMemoria(banco),
      relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
    });

    const recusa = await cadastrarCompra({
      casaId: "casa-da-praia",
      autor: ana,
      nova: {
        ...nova,
        bens: [fogao, { ...fogao, comodoId: "0b7d4e2a-5c6f-4a1b-8e9d-3f2a1c0b9e8d" }],
      },
    });

    expect(recusa).toBe("comodo-nao-encontrado");
    expect(banco.compras).toEqual([]);
    expect(banco.bens).toEqual([]);
  });
});

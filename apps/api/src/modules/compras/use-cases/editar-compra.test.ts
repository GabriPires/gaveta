import type { NovaCompra } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createBancoEmMemoria } from "#/db/banco-em-memoria.ts";
import { createComprasEmMemoria } from "#/modules/compras/repository/compras-em-memoria.ts";
import { makeCadastrarCompra } from "#/modules/compras/use-cases/cadastrar-compra.ts";
import { makeEditarCompra } from "#/modules/compras/use-cases/editar-compra.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };
const bruno = { id: "usuario-bruno", nome: "Bruno Teste" };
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

/** A Compra do fogão que a Ana cadastrou às 12:00 UTC de 10/03/2026. */
async function comACompraDaAna() {
  const deps = {
    compras: createComprasEmMemoria(createBancoEmMemoria()),
    relogio: createRelogioFixo("2026-03-10T12:00:00Z"),
  };
  const compra = await makeCadastrarCompra(deps)({ casaId: "casa-da-praia", autor: ana, nova });
  if (typeof compra === "string") throw new Error(compra);
  return { relogio: deps.relogio, editarCompra: makeEditarCompra(deps), compra };
}

describe("editarCompra", () => {
  test("deve deixar a Compra como os dados dizem, com quem editou e quando", async () => {
    const { relogio, editarCompra, compra } = await comACompraDaAna();
    relogio.avancar({ hours: 26 });

    const editada = await editarCompra({
      casaId: "casa-da-praia",
      compraId: compra.id,
      autor: bruno,
      edicao: {
        ...nova,
        loja: "Outra Loja",
        bens: compra.bens.map(({ id }) => ({ ...fogao, id })),
        bensExcluidos: [],
      },
    });

    expect(editada).toMatchObject({
      id: compra.id,
      loja: "Outra Loja",
      autoria: {
        criadoPor: ana,
        criadoEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
        alteradoPor: bruno,
        alteradoEm: Temporal.Instant.from("2026-03-11T14:00:00Z"),
      },
      bens: [{ nome: "Fogão", autoria: { alteradoPor: ana } }],
    });
  });

  test("deve responder que não achou a Compra de outra Casa", async () => {
    const { editarCompra, compra } = await comACompraDaAna();

    const editada = await editarCompra({
      casaId: "apartamento",
      compraId: compra.id,
      autor: bruno,
      edicao: { ...nova, bensExcluidos: [] },
    });

    expect(editada).toBeNull();
  });
});

import { describe, expect, test } from "vitest";
import { createBensEmMemoria } from "#/modules/bens/repository/bens-em-memoria.ts";
import { makeCadastrarBem } from "#/modules/bens/use-cases/cadastrar-bem.ts";
import { makeEditarBem } from "#/modules/bens/use-cases/editar-bem.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const ana = { id: "usuario-ana", nome: "Ana Teste" };
const bruno = { id: "usuario-bruno", nome: "Bruno Teste" };
const semIdentificacao = {
  marca: null,
  modelo: null,
  numeroDeSerie: null,
  comodoId: null,
  valor: null,
};

describe("editarBem", () => {
  test("deve deixar o Bem como os dados dizem, com quem editou e quando, sem mudar quem cadastrou", async () => {
    const bens = createBensEmMemoria(createBancoEmMemoria());
    const relogio = createRelogioFixo("2026-03-10T12:00:00Z");
    const geladeira = await makeCadastrarBem({ bens, relogio })({
      casaId: "casa-da-praia",
      autor: ana,
      dados: { ...semIdentificacao, nome: "Geladeira", marca: "Frigel", valor: 349_900 },
    });
    if (typeof geladeira === "string") throw new Error(geladeira);
    relogio.avancar({ hours: 26 });

    const editada = await makeEditarBem({ bens, relogio })({
      casaId: "casa-da-praia",
      bemId: geladeira.id,
      autor: bruno,
      dados: { ...semIdentificacao, nome: "Geladeira duplex" },
    });

    expect(editada).toEqual({
      id: geladeira.id,
      nome: "Geladeira duplex",
      marca: null,
      modelo: null,
      numeroDeSerie: null,
      comodo: null,
      valor: null,
      autoria: {
        criadoPor: ana,
        criadoEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
        alteradoPor: bruno,
        alteradoEm: Temporal.Instant.from("2026-03-11T14:00:00Z"),
      },
    });
  });

  test("deve responder que não achou o Bem de outra Casa", async () => {
    const bens = createBensEmMemoria(createBancoEmMemoria());
    const relogio = createRelogioFixo("2026-03-10T12:00:00Z");
    const geladeira = await makeCadastrarBem({ bens, relogio })({
      casaId: "casa-da-praia",
      autor: ana,
      dados: { ...semIdentificacao, nome: "Geladeira" },
    });
    if (typeof geladeira === "string") throw new Error(geladeira);

    const editada = await makeEditarBem({ bens, relogio })({
      casaId: "apartamento",
      bemId: geladeira.id,
      autor: bruno,
      dados: { ...semIdentificacao, nome: "Sucata" },
    });

    expect(editada).toBeNull();
  });
});

import type { DadosDoBem } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createBensEmMemoria } from "#/modules/bens/repository/bens-em-memoria.ts";
import { makeListarBens } from "#/modules/bens/use-cases/listar-bens.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";

const assinatura = {
  por: { id: "usuario-ana", nome: "Ana Teste" },
  em: Temporal.Instant.from("2026-03-10T12:00:00Z"),
};

const bem = (nome: string, comodoId: string | null = null): DadosDoBem => ({
  nome,
  marca: null,
  modelo: null,
  numeroDeSerie: null,
  comodoId,
  valor: null,
});

describe("listarBens", () => {
  test("deve listar os Bens pelo nome, como se lê em português, e só os do Cômodo que o filtro pede", async () => {
    const banco = createBancoEmMemoria();
    const bens = createBensEmMemoria(banco);
    const cozinha = await createComodosEmMemoria(banco)
      .forCasa("casa-da-praia")
      .criar("Cozinha", assinatura);
    if (typeof cozinha === "string") throw new Error(cozinha);
    const daCasa = bens.forCasa("casa-da-praia");
    await daCasa.cadastrar(bem("Micro-ondas", cozinha.id), assinatura);
    await daCasa.cadastrar(bem("Ventilador"), assinatura);
    await daCasa.cadastrar(bem("Aspirador"), assinatura);
    await daCasa.cadastrar(bem("Água gelada (filtro)", cozinha.id), assinatura);
    await daCasa.cadastrar(bem("batedeira", cozinha.id), assinatura);
    const listarBens = makeListarBens({ bens });

    const todos = await listarBens("casa-da-praia");
    const daCozinha = await listarBens("casa-da-praia", { comodo: cozinha.id });

    expect(todos.map((b) => b.nome)).toEqual([
      "Água gelada (filtro)",
      "Aspirador",
      "batedeira",
      "Micro-ondas",
      "Ventilador",
    ]);
    expect(daCozinha.map((b) => b.nome)).toEqual([
      "Água gelada (filtro)",
      "batedeira",
      "Micro-ondas",
    ]);
  });
});

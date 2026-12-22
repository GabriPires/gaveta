import { codigosDosBens, codigosDosComodos } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import {
  bemCadastrado,
  cadastrarBem,
  editarBem,
  excluirBem,
  listarBens,
  nomesDosBens,
  verBem,
} from "#/test/bens.ts";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import { comodoCriado, removerComodo } from "#/test/comodos.ts";
import { compraCadastrada, compraDoFogao, verCompra } from "#/test/compras.ts";
import { ana, bruno, criarMembro } from "#/test/convites.ts";
import { createTestApp } from "#/test/test-app.ts";

const autoriaDaAna = {
  criadoPor: { nome: "Ana Teste" },
  criadoEm: "2026-03-10T12:00:00Z",
  alteradoPor: { nome: "Ana Teste" },
  alteradoEm: "2026-03-10T12:00:00Z",
};

const bemNaoEncontrado = { code: codigosDosBens.bemNaoEncontrado, message: "Bem não encontrado." };

const comodoNaoEncontrado = {
  code: codigosDosComodos.comodoNaoEncontrado,
  message: "O Cômodo escolhido não existe mais nesta Casa.",
};

const idQueNaoExiste = "00000000-0000-4000-8000-000000000000";

describe("POST /api/casas/:casaId/bens", () => {
  test("deve cadastrar o Bem sem Compra, com quem cadastrou e quando", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");

    const response = await cadastrarBem(testApp, daAna.cookies, daAna.casaId, {
      nome: " Geladeira ",
      marca: "Frigel",
      modelo: "FX-400",
      numeroDeSerie: "SN-0001",
      comodoId: cozinha,
      valor: 349_900,
    });

    expect(response.statusCode).toBe(201);
    const geladeira = {
      id: expect.any(String),
      nome: "Geladeira",
      marca: "Frigel",
      modelo: "FX-400",
      numeroDeSerie: "SN-0001",
      comodo: { id: cozinha, nome: "Cozinha" },
      valor: 349_900,
      compra: null,
      autoria: autoriaDaAna,
    };
    expect(response.json()).toEqual(geladeira);
    const bemId = response.json<{ id: string }>().id;
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, bemId)).json()).toEqual(geladeira);
  });

  test("deve cadastrar só com o nome, e o que vem em branco fica sem valor", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    const response = await cadastrarBem(testApp, daAna.cookies, daAna.casaId, {
      nome: "Furadeira",
      marca: "   ",
      modelo: "",
      comodoId: null,
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      nome: "Furadeira",
      marca: null,
      modelo: null,
      numeroDeSerie: null,
      comodo: null,
      valor: null,
    });
  });

  test("deve recusar o Bem sem nome, e o valor negativo ou com fração de centavo", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const dados of [
      { nome: "  " },
      { marca: "Frigel" },
      { nome: "Geladeira", valor: -1 },
      { nome: "Geladeira", valor: 10.5 },
      { nome: "Geladeira", comodoId: "cozinha" },
    ]) {
      const response = await cadastrarBem(testApp, daAna.cookies, daAna.casaId, dados);
      expect(response.statusCode, JSON.stringify(dados)).toBe(400);
    }
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });

  test("deve deixar qualquer Membro cadastrar, com o nome dele na autoria", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);

    const response = await cadastrarBem(testApp, doBruno.cookies, daAna.casaId, { nome: "Sofá" });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      autoria: { criadoPor: { nome: "Bruno Teste" }, alteradoPor: { nome: "Bruno Teste" } },
    });
  });

  test("deve recusar o Cômodo de outra Casa, sem cadastrar", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const varanda = await comodoCriado(testApp, doBruno, "Varanda");

    const response = await cadastrarBem(testApp, daAna.cookies, daAna.casaId, {
      nome: "Rede",
      comodoId: varanda,
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual(comodoNaoEncontrado);
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe, sem cadastrar", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(
      await cadastrarBem(testApp, doBruno.cookies, daAna.casaId, { nome: "Sofá" }),
    );
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });
});

describe("GET /api/casas/:casaId/bens", () => {
  test("deve listar os Bens da Casa em ordem alfabética", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    for (const nome of ["Sofá", "aspirador", "Ar-condicionado", "Fogão"]) {
      await bemCadastrado(testApp, daAna, { nome });
    }

    expect(await nomesDosBens(testApp, daAna)).toEqual([
      "Ar-condicionado",
      "aspirador",
      "Fogão",
      "Sofá",
    ]);
  });

  test("deve filtrar pelo Cômodo, e pelos Bens sem Cômodo", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");
    const sala = await comodoCriado(testApp, daAna, "Sala");
    await bemCadastrado(testApp, daAna, { nome: "Geladeira", comodoId: cozinha });
    await bemCadastrado(testApp, daAna, { nome: "Fogão", comodoId: cozinha });
    await bemCadastrado(testApp, daAna, { nome: "Sofá", comodoId: sala });
    await bemCadastrado(testApp, daAna, { nome: "Furadeira" });

    expect(await nomesDosBens(testApp, daAna, { comodo: cozinha })).toEqual(["Fogão", "Geladeira"]);
    expect(await nomesDosBens(testApp, daAna, { comodo: "nenhum" })).toEqual(["Furadeira"]);
    expect(await nomesDosBens(testApp, daAna, { comodo: idQueNaoExiste })).toEqual([]);
    const invalido = await listarBens(testApp, daAna.cookies, daAna.casaId, { comodo: "sala" });
    expect(invalido.statusCode).toBe(400);
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");
    await bemCadastrado(testApp, daAna, { nome: "Geladeira", comodoId: cozinha });

    expectCasaNaoEncontrada(await listarBens(testApp, doBruno.cookies, daAna.casaId));
    expect(await nomesDosBens(testApp, doBruno)).toEqual([]);
    expect(await nomesDosBens(testApp, doBruno, { comodo: cozinha })).toEqual([]);
  });
});

describe("GET /api/casas/:casaId/bens/:bemId", () => {
  test("deve responder que não encontrou o Bem que não existe", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const bemId of [idQueNaoExiste, "nao-e-uuid"]) {
      const response = await verBem(testApp, daAna.cookies, daAna.casaId, bemId);
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual(bemNaoEncontrado);
    }
  });

  test("deve esconder o Bem de outra Casa, pedido por qualquer caminho", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const geladeira = await bemCadastrado(testApp, daAna, { nome: "Geladeira" });

    const pelaCasaDoBruno = await verBem(testApp, doBruno.cookies, doBruno.casaId, geladeira);

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(bemNaoEncontrado);
    expectCasaNaoEncontrada(await verBem(testApp, doBruno.cookies, daAna.casaId, geladeira));
  });

  test("deve mostrar a loja e a data da Compra em que o Bem veio", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna);

    const response = await verBem(testApp, daAna.cookies, daAna.casaId, compra.idDoBem("Fogão"));

    expect(response.json()).toMatchObject({
      nome: "Fogão",
      compra: { id: compra.id, loja: "Loja Exemplo", data: "2026-03-07" },
    });
  });

  test("deve mostrar sem Cômodo o Bem cujo Cômodo foi removido", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");
    const geladeira = await bemCadastrado(testApp, daAna, { nome: "Geladeira", comodoId: cozinha });

    await removerComodo(testApp, daAna.cookies, daAna.casaId, cozinha);

    const response = await verBem(testApp, daAna.cookies, daAna.casaId, geladeira);
    expect(response.json()).toMatchObject({ nome: "Geladeira", comodo: null });
    expect(await nomesDosBens(testApp, daAna, { comodo: "nenhum" })).toEqual(["Geladeira"]);
  });
});

describe("PUT /api/casas/:casaId/bens/:bemId", () => {
  test("deve editar o Bem, guardando quem alterou por último e quando, e mantendo quem cadastrou", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");
    const geladeira = await bemCadastrado(testApp, daAna, {
      nome: "Geladeira",
      marca: "Frigel",
      comodoId: cozinha,
      valor: 349_900,
    });
    testApp.relogio.avancar({ hours: 26 });

    const response = await editarBem(testApp, doBruno.cookies, daAna.casaId, geladeira, {
      nome: "Geladeira duplex",
      marca: "Frigel",
      modelo: "FX-500",
    });

    expect(response.statusCode).toBe(200);
    const editada = {
      id: geladeira,
      nome: "Geladeira duplex",
      marca: "Frigel",
      modelo: "FX-500",
      numeroDeSerie: null,
      comodo: null,
      valor: null,
      compra: null,
      autoria: {
        ...autoriaDaAna,
        alteradoPor: { nome: "Bruno Teste" },
        alteradoEm: "2026-03-11T14:00:00Z",
      },
    };
    expect(response.json()).toEqual(editada);
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, geladeira)).json()).toEqual(editada);
  });

  test("deve manter na mesma Compra o Bem editado", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna);

    const response = await editarBem(
      testApp,
      daAna.cookies,
      daAna.casaId,
      compra.idDoBem("Fogão"),
      {
        nome: "Fogão 5 bocas",
      },
    );

    expect(response.json()).toMatchObject({ nome: "Fogão 5 bocas", compra: { id: compra.id } });
  });

  test("deve recusar o Cômodo de outra Casa, sem mudar o Bem", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const varanda = await comodoCriado(testApp, doBruno, "Varanda");
    const rede = await bemCadastrado(testApp, daAna, { nome: "Rede" });

    const response = await editarBem(testApp, daAna.cookies, daAna.casaId, rede, {
      nome: "Rede",
      comodoId: varanda,
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual(comodoNaoEncontrado);
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, rede)).json()).toMatchObject({
      comodo: null,
      autoria: autoriaDaAna,
    });
  });

  test("deve recusar os dados inválidos, sem mudar o Bem", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const rede = await bemCadastrado(testApp, daAna, { nome: "Rede" });

    const response = await editarBem(testApp, daAna.cookies, daAna.casaId, rede, { nome: "" });

    expect(response.statusCode).toBe(400);
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Rede"]);
  });

  test("deve deixar intocado o Bem de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const geladeira = await bemCadastrado(testApp, daAna, { nome: "Geladeira" });

    const pelaCasaDoBruno = await editarBem(testApp, doBruno.cookies, doBruno.casaId, geladeira, {
      nome: "Sucata",
    });

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(bemNaoEncontrado);
    expectCasaNaoEncontrada(
      await editarBem(testApp, doBruno.cookies, daAna.casaId, geladeira, { nome: "Sucata" }),
    );
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, geladeira)).json()).toMatchObject({
      nome: "Geladeira",
      autoria: autoriaDaAna,
    });
  });
});

describe("DELETE /api/casas/:casaId/bens/:bemId", () => {
  test("deve excluir o Bem, que some da lista", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const geladeira = await bemCadastrado(testApp, daAna, { nome: "Geladeira" });
    await bemCadastrado(testApp, daAna, { nome: "Fogão" });

    const response = await excluirBem(testApp, daAna.cookies, daAna.casaId, geladeira);

    expect(response.statusCode).toBe(204);
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Fogão"]);
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, geladeira)).statusCode).toBe(404);
    const deNovo = await excluirBem(testApp, daAna.cookies, daAna.casaId, geladeira);
    expect(deNovo.statusCode).toBe(404);
    expect(deNovo.json()).toEqual(bemNaoEncontrado);
  });

  test("deve excluir um dos Bens de uma Compra, e recusar o último, que só sai com ela", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const { id, idDoBem } = await compraCadastrada(testApp, daAna, {
      ...compraDoFogao,
      bens: [{ nome: "Fogão" }, { nome: "Coifa" }],
    });

    const coifa = await excluirBem(testApp, daAna.cookies, daAna.casaId, idDoBem("Coifa"));
    const fogao = await excluirBem(testApp, daAna.cookies, daAna.casaId, idDoBem("Fogão"));

    expect(coifa.statusCode).toBe(204);
    expect(fogao.statusCode).toBe(409);
    expect(fogao.json()).toEqual({
      code: codigosDosBens.ultimoBemDaCompra,
      message: "Este é o único Bem da Compra. Para tirá-lo, exclua a Compra.",
    });
    expect((await verCompra(testApp, daAna.cookies, daAna.casaId, id)).json()).toMatchObject({
      bens: [{ nome: "Fogão" }],
    });
  });

  test("deve deixar intocado o Bem de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const geladeira = await bemCadastrado(testApp, daAna, { nome: "Geladeira" });

    const pelaCasaDoBruno = await excluirBem(testApp, doBruno.cookies, doBruno.casaId, geladeira);

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expectCasaNaoEncontrada(await excluirBem(testApp, doBruno.cookies, daAna.casaId, geladeira));
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Geladeira"]);
  });
});

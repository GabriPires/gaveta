import { codigosDasCompras, codigosDosBens, codigosDosComodos } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { bemCadastrado, nomesDosBens } from "#/test/bens.ts";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import { comodoCriado } from "#/test/comodos.ts";
import {
  cadastrarCompra,
  compraCadastrada,
  compraDoFogao,
  editarCompra,
  excluirCompra,
  verCompra,
} from "#/test/compras.ts";
import { ana, bruno, criarMembro } from "#/test/convites.ts";
import { createTestApp } from "#/test/test-app.ts";

const autoriaDaAna = {
  criadoPor: { nome: "Ana Teste" },
  criadoEm: "2026-03-10T12:00:00Z",
  alteradoPor: { nome: "Ana Teste" },
  alteradoEm: "2026-03-10T12:00:00Z",
};

const compraNaoEncontrada = {
  code: codigosDasCompras.compraNaoEncontrada,
  message: "Compra não encontrada.",
};

const comodoNaoEncontrado = {
  code: codigosDosComodos.comodoNaoEncontrado,
  message: "O Cômodo escolhido não existe mais nesta Casa.",
};

const idQueNaoExiste = "00000000-0000-4000-8000-000000000000";

describe("POST /api/casas/:casaId/compras", () => {
  test("deve cadastrar a Compra com os Bens de uma vez, com quem cadastrou e quando", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");

    const response = await cadastrarCompra(testApp, daAna.cookies, daAna.casaId, {
      loja: " Loja Exemplo ",
      data: "2026-03-07",
      valorTotal: 512_990,
      formaDePagamento: "cartao",
      parcelas: 10,
      bens: [
        { nome: "Geladeira", marca: "Frigel", comodoId: cozinha, valor: 349_900 },
        { nome: "Aspirador" },
      ],
    });

    expect(response.statusCode).toBe(201);
    const compra = {
      id: expect.any(String),
      loja: "Loja Exemplo",
      data: "2026-03-07",
      valorTotal: 512_990,
      formaDePagamento: "cartao",
      parcelas: 10,
      bens: [
        {
          id: expect.any(String),
          nome: "Aspirador",
          marca: null,
          modelo: null,
          numeroDeSerie: null,
          comodo: null,
          valor: null,
          autoria: autoriaDaAna,
        },
        {
          id: expect.any(String),
          nome: "Geladeira",
          marca: "Frigel",
          modelo: null,
          numeroDeSerie: null,
          comodo: { id: cozinha, nome: "Cozinha" },
          valor: 349_900,
          autoria: autoriaDaAna,
        },
      ],
      autoria: autoriaDaAna,
    };
    expect(response.json()).toEqual(compra);
    const { id } = response.json<{ id: string }>();
    expect((await verCompra(testApp, daAna.cookies, daAna.casaId, id)).json()).toEqual(compra);
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Aspirador", "Geladeira"]);
  });

  test("deve recusar a Compra sem Bem, e a que não diz loja, data, valor, forma de pagamento ou parcelas", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const engano of [
      { bens: [] },
      { bens: undefined },
      { bens: [{ nome: "Fogão" }, { nome: "  " }] },
      { loja: "  " },
      { data: "07/03/2026" },
      { data: "2026-02-30" },
      { data: "0026-03-07" },
      { valorTotal: undefined },
      { valorTotal: -1 },
      { valorTotal: 10.5 },
      { formaDePagamento: "permuta" },
      { parcelas: undefined },
      { formaDePagamento: "cartao", parcelas: 0 },
      { formaDePagamento: "a-vista", parcelas: 3 },
    ]) {
      const response = await cadastrarCompra(testApp, daAna.cookies, daAna.casaId, {
        ...compraDoFogao,
        ...engano,
      });
      expect(response.statusCode, JSON.stringify(engano)).toBe(400);
    }
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });

  test("deve guardar as parcelas de cada forma de pagamento", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const [formaDePagamento, parcelas] of [
      ["a-vista", 1],
      ["cartao", 12],
      ["carne-ou-boleto", 24],
      ["financiamento", 60],
    ] as const) {
      const { id } = await compraCadastrada(testApp, daAna, {
        ...compraDoFogao,
        formaDePagamento,
        parcelas,
      });
      expect((await verCompra(testApp, daAna.cookies, daAna.casaId, id)).json()).toMatchObject({
        formaDePagamento,
        parcelas,
      });
    }
  });

  test("deve deixar qualquer Membro cadastrar, com o nome dele na Compra e nos Bens", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);

    const response = await cadastrarCompra(testApp, doBruno.cookies, daAna.casaId, compraDoFogao);

    expect(response.statusCode).toBe(201);
    const autoria = { criadoPor: { nome: "Bruno Teste" }, alteradoPor: { nome: "Bruno Teste" } };
    expect(response.json()).toMatchObject({ autoria, bens: [{ autoria }] });
  });

  test("deve recusar um Bem no Cômodo de outra Casa, sem cadastrar a Compra nem os outros Bens", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const varanda = await comodoCriado(testApp, doBruno, "Varanda");

    const response = await cadastrarCompra(testApp, daAna.cookies, daAna.casaId, {
      ...compraDoFogao,
      bens: [{ nome: "Fogão" }, { nome: "Rede", comodoId: varanda }],
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual(comodoNaoEncontrado);
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe, sem cadastrar", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(
      await cadastrarCompra(testApp, doBruno.cookies, daAna.casaId, compraDoFogao),
    );
    expect(await nomesDosBens(testApp, daAna)).toEqual([]);
  });
});

describe("GET /api/casas/:casaId/compras/:compraId", () => {
  test("deve responder que não encontrou a Compra que não existe", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const compraId of [idQueNaoExiste, "nao-e-uuid"]) {
      const response = await verCompra(testApp, daAna.cookies, daAna.casaId, compraId);
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual(compraNaoEncontrada);
    }
  });

  test("deve esconder a Compra de outra Casa, pedida por qualquer caminho", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const { id } = await compraCadastrada(testApp, daAna);

    const pelaCasaDoBruno = await verCompra(testApp, doBruno.cookies, doBruno.casaId, id);

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(compraNaoEncontrada);
    expectCasaNaoEncontrada(await verCompra(testApp, doBruno.cookies, daAna.casaId, id));
  });
});

describe("PUT /api/casas/:casaId/compras/:compraId", () => {
  test("deve editar a Compra e os Bens, guardando quem alterou o quê", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const compra = await compraCadastrada(testApp, daAna, {
      ...compraDoFogao,
      bens: [{ nome: "Fogão" }, { nome: "Coifa" }, { nome: "Panela" }],
    });
    testApp.relogio.avancar({ hours: 26 });

    const response = await editarCompra(testApp, doBruno.cookies, daAna.casaId, compra.id, {
      loja: "Outra Loja",
      data: "2026-03-06",
      valorTotal: 200_000,
      formaDePagamento: "financiamento",
      parcelas: 24,
      bens: [
        { id: compra.idDoBem("Fogão"), nome: "Fogão", valor: 128_990 },
        { id: compra.idDoBem("Coifa"), nome: "Coifa" },
        { nome: "Micro-ondas" },
      ],
      bensExcluidos: [compra.idDoBem("Panela")],
    });

    expect(response.statusCode).toBe(200);
    const alteradoPeloBruno = {
      ...autoriaDaAna,
      alteradoPor: { nome: "Bruno Teste" },
      alteradoEm: "2026-03-11T14:00:00Z",
    };
    expect(response.json()).toMatchObject({
      id: compra.id,
      loja: "Outra Loja",
      data: "2026-03-06",
      valorTotal: 200_000,
      formaDePagamento: "financiamento",
      parcelas: 24,
      bens: [
        { nome: "Coifa", autoria: autoriaDaAna },
        { nome: "Fogão", valor: 128_990, autoria: alteradoPeloBruno },
        { nome: "Micro-ondas", autoria: { criadoPor: { nome: "Bruno Teste" } } },
      ],
      autoria: alteradoPeloBruno,
    });
    const vista = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(vista.json()).toEqual(response.json());
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Coifa", "Fogão", "Micro-ondas"]);
  });

  test("deve editar só a Compra, com os Bens e a autoria deles como estavam", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const compra = await compraCadastrada(testApp, daAna);

    const response = await editarCompra(testApp, doBruno.cookies, daAna.casaId, compra.id, {
      ...compraDoFogao,
      loja: "Outra Loja",
      bens: [],
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      loja: "Outra Loja",
      autoria: { alteradoPor: { nome: "Bruno Teste" } },
      bens: [{ nome: "Fogão", autoria: autoriaDaAna }],
    });
  });

  test("deve recusar a edição que deixaria a Compra sem Bem, sem mudar nada", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna);
    const antes = (await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id)).json();

    const response = await editarCompra(testApp, daAna.cookies, daAna.casaId, compra.id, {
      ...compraDoFogao,
      loja: "Outra Loja",
      bens: [],
      bensExcluidos: [compra.idDoBem("Fogão")],
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual({
      code: codigosDasCompras.compraSemBem,
      message: "Toda Compra tem pelo menos um Bem.",
    });
    const depois = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(depois.json()).toEqual(antes);
  });

  test("deve recusar a edição com dados inválidos, sem mudar nada", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna);
    const antes = (await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id)).json();

    for (const engano of [
      { bens: [{ id: compra.idDoBem("Fogão"), nome: "" }] },
      { loja: "" },
      { formaDePagamento: "a-vista", parcelas: 2 },
    ]) {
      const response = await editarCompra(testApp, daAna.cookies, daAna.casaId, compra.id, {
        ...compraDoFogao,
        ...engano,
      });
      expect(response.statusCode, JSON.stringify(engano)).toBe(400);
    }

    const depois = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(depois.json()).toEqual(antes);
  });

  test("deve recusar um Bem que não é da Compra, sem mudar nada", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const compra = await compraCadastrada(testApp, daAna);
    const daAnaSemCompra = await bemCadastrado(testApp, daAna, { nome: "Furadeira" });
    const doVizinho = await bemCadastrado(testApp, doBruno, { nome: "Televisão" });

    for (const id of [daAnaSemCompra, doVizinho]) {
      const response = await editarCompra(testApp, daAna.cookies, daAna.casaId, compra.id, {
        ...compraDoFogao,
        loja: "Outra Loja",
        bens: [{ id, nome: "Sucata" }],
      });
      expect(response.statusCode).toBe(422);
      expect(response.json()).toEqual({
        code: codigosDosBens.bemNaoEncontrado,
        message: "Um dos Bens não está mais nesta Compra.",
      });
    }

    const depois = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(depois.json()).toMatchObject({ loja: "Loja Exemplo", bens: [{ nome: "Fogão" }] });
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Fogão", "Furadeira"]);
    expect(await nomesDosBens(testApp, doBruno)).toEqual(["Televisão"]);
  });

  test("deve recusar o Cômodo de outra Casa, sem mudar nada", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const varanda = await comodoCriado(testApp, doBruno, "Varanda");
    const compra = await compraCadastrada(testApp, daAna);

    const response = await editarCompra(testApp, daAna.cookies, daAna.casaId, compra.id, {
      ...compraDoFogao,
      loja: "Outra Loja",
      bens: [{ nome: "Rede", comodoId: varanda }],
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual(comodoNaoEncontrado);
    const depois = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(depois.json()).toMatchObject({ loja: "Loja Exemplo", bens: [{ nome: "Fogão" }] });
  });

  test("deve deixar intocada a Compra de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const compra = await compraCadastrada(testApp, daAna);
    const edicao = { ...compraDoFogao, loja: "Outra Loja" };

    const pelaCasaDoBruno = await editarCompra(
      testApp,
      doBruno.cookies,
      doBruno.casaId,
      compra.id,
      edicao,
    );

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(compraNaoEncontrada);
    expectCasaNaoEncontrada(
      await editarCompra(testApp, doBruno.cookies, daAna.casaId, compra.id, edicao),
    );
    const depois = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(depois.json()).toMatchObject({ loja: "Loja Exemplo", autoria: autoriaDaAna });
    expect(await nomesDosBens(testApp, doBruno)).toEqual([]);
  });
});

describe("DELETE /api/casas/:casaId/compras/:compraId", () => {
  test("deve excluir a Compra com os Bens que a confirmação listou", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna, {
      ...compraDoFogao,
      bens: [{ nome: "Fogão" }, { nome: "Coifa" }],
    });
    await bemCadastrado(testApp, daAna, { nome: "Furadeira" });
    const bens = [compra.idDoBem("Fogão"), compra.idDoBem("Coifa")];

    const response = await excluirCompra(testApp, daAna.cookies, daAna.casaId, compra.id, bens);

    expect(response.statusCode).toBe(204);
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Furadeira"]);
    const vista = await verCompra(testApp, daAna.cookies, daAna.casaId, compra.id);
    expect(vista.statusCode).toBe(404);
    const deNovo = await excluirCompra(testApp, daAna.cookies, daAna.casaId, compra.id, bens);
    expect(deNovo.statusCode).toBe(404);
    expect(deNovo.json()).toEqual(compraNaoEncontrada);
  });

  test("deve recusar excluir um Bem que a confirmação não listou, sem excluir nada", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const compra = await compraCadastrada(testApp, daAna, {
      ...compraDoFogao,
      bens: [{ nome: "Fogão" }, { nome: "Coifa" }],
    });

    const response = await excluirCompra(testApp, daAna.cookies, daAna.casaId, compra.id, [
      compra.idDoBem("Fogão"),
    ]);

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      code: codigosDasCompras.bensPorConfirmar,
      message: "A Compra tem um Bem que a confirmação não listou.",
    });
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Coifa", "Fogão"]);
  });

  test("deve deixar intocada a Compra de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const compra = await compraCadastrada(testApp, daAna);
    const bens = [compra.idDoBem("Fogão")];

    const pelaCasaDoBruno = await excluirCompra(
      testApp,
      doBruno.cookies,
      doBruno.casaId,
      compra.id,
      bens,
    );

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(compraNaoEncontrada);
    expectCasaNaoEncontrada(
      await excluirCompra(testApp, doBruno.cookies, daAna.casaId, compra.id, bens),
    );
    expect(await nomesDosBens(testApp, daAna)).toEqual(["Fogão"]);
  });
});

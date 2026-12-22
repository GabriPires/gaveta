import { codigosDosComodos } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import {
  comodoCriado,
  criarComodo,
  listarComodos,
  removerComodo,
  renomearComodo,
} from "#/test/comodos.ts";
import { ana, bruno, criarMembro } from "#/test/convites.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

type Dono = { cookies: Record<string, string>; casaId: string };

async function nomesDosComodos(testApp: TestApp, { cookies, casaId }: Dono) {
  const response = await listarComodos(testApp, cookies, casaId);
  expect(response.statusCode).toBe(200);
  return response.json<{ comodos: { nome: string }[] }>().comodos.map((comodo) => comodo.nome);
}

const autoriaDaAna = {
  criadoPor: { nome: "Ana Teste" },
  criadoEm: "2026-03-10T12:00:00Z",
  alteradoPor: { nome: "Ana Teste" },
  alteradoEm: "2026-03-10T12:00:00Z",
};

const comodoNaoEncontrado = {
  code: codigosDosComodos.comodoNaoEncontrado,
  message: "Cômodo não encontrado.",
};

const comodoRepetido = {
  code: codigosDosComodos.comodoRepetido,
  message: "A Casa já tem um Cômodo com este nome.",
};

describe("POST /api/casas/:casaId/comodos", () => {
  test("deve criar o Cômodo, que entra na lista da Casa, com quem criou e quando", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await criarUsuarioComCasa(testApp, ana);

    const response = await criarComodo(testApp, cookies, casaId, "  Cozinha ");

    expect(response.statusCode).toBe(201);
    const cozinha = { id: expect.any(String), nome: "Cozinha", autoria: autoriaDaAna };
    expect(response.json()).toEqual(cozinha);
    expect((await listarComodos(testApp, cookies, casaId)).json()).toEqual({ comodos: [cozinha] });
  });

  test("deve deixar qualquer Membro montar a lista, não só o Administrador", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);

    const response = await criarComodo(testApp, doBruno.cookies, daAna.casaId, "Lavanderia");

    expect(response.statusCode).toBe(201);
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Lavanderia"]);
  });

  test("deve recusar o nome que a Casa já tem, sem diferenciar maiúsculas", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    await comodoCriado(testApp, daAna, "Cozinha");

    const response = await criarComodo(testApp, daAna.cookies, daAna.casaId, "COZINHA");

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual(comodoRepetido);
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Cozinha"]);
  });

  test("deve recusar o nome em branco", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    const response = await criarComodo(testApp, daAna.cookies, daAna.casaId, "   ");

    expect(response.statusCode).toBe(400);
    expect(await nomesDosComodos(testApp, daAna)).toEqual([]);
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe, sem criar", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(await criarComodo(testApp, doBruno.cookies, daAna.casaId, "Garagem"));

    expect(await nomesDosComodos(testApp, daAna)).toEqual([]);
  });
});

describe("GET /api/casas/:casaId/comodos", () => {
  test("deve listar os Cômodos da Casa em ordem alfabética", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    for (const nome of ["Sala", "banheiro", "Área de serviço", "Cozinha"]) {
      await comodoCriado(testApp, daAna, nome);
    }

    expect(await nomesDosComodos(testApp, daAna)).toEqual([
      "Área de serviço",
      "banheiro",
      "Cozinha",
      "Sala",
    ]);
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    await comodoCriado(testApp, daAna, "Cozinha");

    expectCasaNaoEncontrada(await listarComodos(testApp, doBruno.cookies, daAna.casaId));
    expect(await nomesDosComodos(testApp, doBruno)).toEqual([]);
  });
});

describe("PUT /api/casas/:casaId/comodos/:comodoId", () => {
  test("deve renomear o Cômodo, aceitando trocar só as maiúsculas do próprio nome", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const comodoId = await comodoCriado(testApp, daAna, "cozinha");

    const response = await renomearComodo(
      testApp,
      daAna.cookies,
      daAna.casaId,
      comodoId,
      " Cozinha ",
    );

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: comodoId, nome: "Cozinha" });
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Cozinha"]);
  });

  test("deve guardar o Membro que renomeou por último, e quando", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const comodoId = await comodoCriado(testApp, daAna, "Cozinha");
    testApp.relogio.avancar({ hours: 26 });

    const response = await renomearComodo(testApp, doBruno.cookies, daAna.casaId, comodoId, "Copa");

    expect(response.statusCode).toBe(200);
    const copa = {
      id: comodoId,
      nome: "Copa",
      autoria: {
        ...autoriaDaAna,
        alteradoPor: { nome: "Bruno Teste" },
        alteradoEm: "2026-03-11T14:00:00Z",
      },
    };
    expect(response.json()).toEqual(copa);
    expect((await listarComodos(testApp, daAna.cookies, daAna.casaId)).json()).toEqual({
      comodos: [copa],
    });
  });

  test("deve recusar o nome de outro Cômodo da Casa", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    await comodoCriado(testApp, daAna, "Cozinha");
    const copa = await comodoCriado(testApp, daAna, "Copa");

    const response = await renomearComodo(testApp, daAna.cookies, daAna.casaId, copa, "cozinha");

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual(comodoRepetido);
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Copa", "Cozinha"]);
  });

  test("deve responder que não encontrou o Cômodo que não existe", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);

    for (const comodoId of ["00000000-0000-4000-8000-000000000000", "nao-e-uuid"]) {
      const response = await renomearComodo(testApp, daAna.cookies, daAna.casaId, comodoId, "X");
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual(comodoNaoEncontrado);
    }
  });

  test("deve deixar intocado o Cômodo de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");

    const pelaCasaDoBruno = await renomearComodo(
      testApp,
      doBruno.cookies,
      doBruno.casaId,
      cozinha,
      "Garagem",
    );

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual(comodoNaoEncontrado);
    expectCasaNaoEncontrada(
      await renomearComodo(testApp, doBruno.cookies, daAna.casaId, cozinha, "Garagem"),
    );
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Cozinha"]);
  });
});

describe("DELETE /api/casas/:casaId/comodos/:comodoId", () => {
  test("deve remover o Cômodo, que sai da lista", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");
    await comodoCriado(testApp, daAna, "Sala");

    const response = await removerComodo(testApp, daAna.cookies, daAna.casaId, cozinha);

    expect(response.statusCode).toBe(204);
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Sala"]);
    const deNovo = await removerComodo(testApp, daAna.cookies, daAna.casaId, cozinha);
    expect(deNovo.statusCode).toBe(404);
    expect(deNovo.json()).toEqual(comodoNaoEncontrado);
  });

  test("deve deixar intocado o Cômodo de outra Casa", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const cozinha = await comodoCriado(testApp, daAna, "Cozinha");

    const pelaCasaDoBruno = await removerComodo(testApp, doBruno.cookies, doBruno.casaId, cozinha);

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expectCasaNaoEncontrada(await removerComodo(testApp, doBruno.cookies, daAna.casaId, cozinha));
    expect(await nomesDosComodos(testApp, daAna)).toEqual(["Cozinha"]);
  });
});

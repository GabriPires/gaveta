import { randomUUID } from "node:crypto";
import { codigosDasCasas, codigosDosMembros } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { bemCadastrado, verBem } from "#/test/bens.ts";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import { ana, bruno, criarMembro } from "#/test/convites.ts";
import {
  idDoMembro,
  listarMembros,
  mudarPapel,
  papeisDosMembros,
  removerMembro,
  sairDaCasa,
} from "#/test/membros.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

const carla = { nome: "Carla Teste", email: "carla@exemplo.com" };

type Resposta = Awaited<ReturnType<TestApp["app"]["inject"]>>;

/** A Casa da Praia, com a Ana como Administrador e o Bruno como Membro. */
async function criarCasaComBruno(testApp: TestApp) {
  const daAna = await criarUsuarioComCasa(testApp, ana);
  const { cookies } = await criarMembro(testApp, daAna, bruno);
  const { casaId } = daAna;
  return {
    casaId,
    ana: { ...daAna, id: await idDoMembro(testApp, daAna, ana.email) },
    bruno: { cookies, casaId, id: await idDoMembro(testApp, daAna, bruno.email) },
  };
}

function expectSoAdministrador(response: Resposta) {
  expect(response.statusCode).toBe(403);
  expect(response.json()).toMatchObject({ code: codigosDasCasas.soAdministrador });
}

function expectUltimoAdministrador(response: Resposta) {
  expect(response.statusCode).toBe(409);
  expect(response.json()).toMatchObject({ code: codigosDosMembros.ultimoAdministrador });
}

function expectMembroNaoEncontrado(response: Resposta) {
  expect(response.statusCode).toBe(404);
  expect(response.json()).toEqual({
    code: codigosDosMembros.membroNaoEncontrado,
    message: "Membro não encontrado.",
  });
}

describe("GET /api/casas/:casaId/membros", () => {
  test("deve mostrar a todo Membro quem participa da Casa e o papel de cada um", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);
    await criarMembro(testApp, casa.ana, { nome: "Álvaro Teste", email: "alvaro@exemplo.com" });

    const response = await listarMembros(testApp, casa.bruno.cookies, casa.casaId);

    expect(response.statusCode).toBe(200);
    // O Administrador primeiro; depois, pelo nome.
    expect(response.json()).toEqual({
      membros: [
        { usuarioId: casa.ana.id, ...ana, papel: "administrador" },
        {
          usuarioId: expect.any(String),
          nome: "Álvaro Teste",
          email: "alvaro@exemplo.com",
          papel: "membro",
        },
        { usuarioId: casa.bruno.id, ...bruno, papel: "membro" },
      ],
    });
  });

  test("deve esconder os Membros de quem não é da Casa", async () => {
    await using testApp = await createTestApp();
    const vizinhas = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(
      await listarMembros(testApp, vizinhas.bruno.cookies, vizinhas.ana.casaId),
    );
  });
});

describe("PUT /api/casas/:casaId/membros/:usuarioId/papel", () => {
  test("deve promover o Membro, que passa a administrar a Casa", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    const response = await mudarPapel(
      testApp,
      casa.ana.cookies,
      casa.casaId,
      casa.bruno.id,
      "administrador",
    );

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      usuarioId: casa.bruno.id,
      ...bruno,
      papel: "administrador",
    });
    // O Bruno já pode fazer o que só o Administrador faz.
    const rebaixada = await mudarPapel(
      testApp,
      casa.bruno.cookies,
      casa.casaId,
      casa.ana.id,
      "membro",
    );
    expect(rebaixada.statusCode).toBe(200);
    expect(await papeisDosMembros(testApp, casa.ana)).toEqual({
      "Ana Teste": "membro",
      "Bruno Teste": "administrador",
    });
  });

  test("deve recusar rebaixar o último Administrador", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    expectUltimoAdministrador(
      await mudarPapel(testApp, casa.ana.cookies, casa.casaId, casa.ana.id, "membro"),
    );

    expect(await papeisDosMembros(testApp, casa.ana)).toEqual({
      "Ana Teste": "administrador",
      "Bruno Teste": "membro",
    });
  });

  test("deve recusar o pedido de um Membro, até para si mesmo", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    expectSoAdministrador(
      await mudarPapel(testApp, casa.bruno.cookies, casa.casaId, casa.bruno.id, "administrador"),
    );

    expect(await papeisDosMembros(testApp, casa.ana)).toMatchObject({ "Bruno Teste": "membro" });
  });

  test("deve recusar um papel que não existe e quem não é Membro da Casa", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    const papelInvalido = await mudarPapel(
      testApp,
      casa.ana.cookies,
      casa.casaId,
      casa.bruno.id,
      "dono",
    );

    expect(papelInvalido.statusCode).toBe(400);
    expectMembroNaoEncontrado(
      await mudarPapel(testApp, casa.ana.cookies, casa.casaId, randomUUID(), "administrador"),
    );
  });

  test("deve deixar intocados os Membros de outra Casa", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);
    const daCarla = await criarUsuarioComCasa(testApp, carla, "Apartamento");

    // Pela Casa da Ana, e pela própria Casa da Carla.
    expectCasaNaoEncontrada(
      await mudarPapel(testApp, daCarla.cookies, casa.casaId, casa.bruno.id, "administrador"),
    );
    expectMembroNaoEncontrado(
      await mudarPapel(testApp, daCarla.cookies, daCarla.casaId, casa.bruno.id, "administrador"),
    );

    expect(await papeisDosMembros(testApp, casa.ana)).toMatchObject({ "Bruno Teste": "membro" });
  });
});

describe("DELETE /api/casas/:casaId/membros/:usuarioId", () => {
  test("deve tirar da Casa o Membro removido, que deixa de vê-la", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    const response = await removerMembro(testApp, casa.ana.cookies, casa.casaId, casa.bruno.id);

    expect(response.statusCode).toBe(204);
    expect(await papeisDosMembros(testApp, casa.ana)).toEqual({ "Ana Teste": "administrador" });
    expectCasaNaoEncontrada(await listarMembros(testApp, casa.bruno.cookies, casa.casaId));
    expectMembroNaoEncontrado(
      await removerMembro(testApp, casa.ana.cookies, casa.casaId, casa.bruno.id),
    );
  });

  test("deve recusar remover o último Administrador", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    expectUltimoAdministrador(
      await removerMembro(testApp, casa.ana.cookies, casa.casaId, casa.ana.id),
    );

    expect(await papeisDosMembros(testApp, casa.bruno)).toMatchObject({
      "Ana Teste": "administrador",
    });
  });

  test("deve recusar o pedido de um Membro", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);
    await criarMembro(testApp, casa.ana, carla);
    const idDaCarla = await idDoMembro(testApp, casa.ana, carla.email);

    expectSoAdministrador(await removerMembro(testApp, casa.bruno.cookies, casa.casaId, idDaCarla));

    expect(await papeisDosMembros(testApp, casa.ana)).toHaveProperty("Carla Teste");
  });

  test("deve deixar intocados os Membros de outra Casa", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);
    const daCarla = await criarUsuarioComCasa(testApp, carla, "Apartamento");

    expectCasaNaoEncontrada(
      await removerMembro(testApp, daCarla.cookies, casa.casaId, casa.bruno.id),
    );
    expectMembroNaoEncontrado(
      await removerMembro(testApp, daCarla.cookies, daCarla.casaId, casa.bruno.id),
    );

    expect(await papeisDosMembros(testApp, casa.ana)).toHaveProperty("Bruno Teste");
  });
});

describe("DELETE /api/casas/:casaId/participacao", () => {
  test("deve tirar o Membro da Casa e manter nela os registros que ele criou, com o nome dele", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);
    const furadeira = await bemCadastrado(testApp, casa.bruno, { nome: "Furadeira" });

    const response = await sairDaCasa(testApp, casa.bruno.cookies, casa.casaId);

    expect(response.statusCode).toBe(204);
    expectCasaNaoEncontrada(await listarMembros(testApp, casa.bruno.cookies, casa.casaId));
    const bem = await verBem(testApp, casa.ana.cookies, casa.casaId, furadeira);
    expect(bem.json()).toMatchObject({
      nome: "Furadeira",
      autoria: { criadoPor: { nome: "Bruno Teste" } },
    });
  });

  test("deve recusar a saída do último Administrador até ele promover outro Membro", async () => {
    await using testApp = await createTestApp();
    const casa = await criarCasaComBruno(testApp);

    expectUltimoAdministrador(await sairDaCasa(testApp, casa.ana.cookies, casa.casaId));
    await mudarPapel(testApp, casa.ana.cookies, casa.casaId, casa.bruno.id, "administrador");
    const response = await sairDaCasa(testApp, casa.ana.cookies, casa.casaId);

    expect(response.statusCode).toBe(204);
    expect(await papeisDosMembros(testApp, casa.bruno)).toEqual({ "Bruno Teste": "administrador" });
  });

  test("deve recusar quem não é Membro da Casa", async () => {
    await using testApp = await createTestApp();
    const vizinhas = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(await sairDaCasa(testApp, vizinhas.bruno.cookies, vizinhas.ana.casaId));

    expect(await papeisDosMembros(testApp, vizinhas.ana)).toEqual({
      "Ana Teste": "administrador",
    });
  });
});

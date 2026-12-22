import { randomUUID } from "node:crypto";
import { codigosDasCasas, codigosDoAcesso } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";
import { criarUsuarioConfirmado } from "#/test/acesso.ts";
import { bemCadastrado } from "#/test/bens.ts";
import {
  criarCasa,
  criarCasasVizinhas,
  editarCasa,
  excluirCasa,
  expectCasaNaoEncontrada,
  listarCasas,
  verCasa,
} from "#/test/casas.ts";
import { comodoCriado } from "#/test/comodos.ts";
import { anaConvidaOBruno, criarMembro, verConvite } from "#/test/convites.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

function usarCasa(testApp: TestApp, cookies: Record<string, string>, casaId: string) {
  return testApp.app.inject({ method: "PUT", url: `/api/casas/${casaId}/uso`, cookies });
}

describe("POST /api/casas", () => {
  test("deve criar a Casa com quem a criou como Administrador e o fuso de São Paulo", async () => {
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });

    const response = await criarCasa(testApp, cookies, "  Casa da Praia ");

    expect(response.statusCode).toBe(201);
    const casa = response.json();
    expect(casa).toEqual({
      id: expect.any(String),
      nome: "Casa da Praia",
      fuso: "America/Sao_Paulo",
      papel: "administrador",
      hoje: "2026-03-10",
    });
    expect((await listarCasas(testApp, cookies)).json()).toEqual({
      casas: [{ id: casa.id, nome: "Casa da Praia", papel: "administrador" }],
      ultimaCasaId: casa.id,
    });
  });

  test("deve recusar o nome em branco", async () => {
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });

    const response = await criarCasa(testApp, cookies, "   ");

    expect(response.statusCode).toBe(400);
    expect((await listarCasas(testApp, cookies)).json()).toEqual({ casas: [], ultimaCasaId: null });
  });

  test("deve recusar quem não tem sessão", async () => {
    await using testApp = await createTestApp();

    const response = await criarCasa(testApp, {}, "Casa da Praia");

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      code: codigosDoAcesso.semSessao,
      message: "Entre no Gaveta para continuar.",
    });
  });
});

describe("GET /api/casas", () => {
  test("deve listar só as Casas de que o Usuário é Membro", async () => {
    await using testApp = await createTestApp();
    const { ana, bruno } = await criarCasasVizinhas(testApp);
    const segunda = (await criarCasa(testApp, ana.cookies, "Apartamento")).json<{ id: string }>();

    const response = await listarCasas(testApp, ana.cookies);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      casas: [
        { id: segunda.id, nome: "Apartamento", papel: "administrador" },
        { id: ana.casaId, nome: "Casa da Praia", papel: "administrador" },
      ],
      ultimaCasaId: segunda.id,
    });
    expect(response.json().casas).not.toContainEqual(expect.objectContaining({ id: bruno.casaId }));
  });

  test("deve recusar quem não tem sessão", async () => {
    await using testApp = await createTestApp();

    const response = await listarCasas(testApp, {});

    expect(response.statusCode).toBe(401);
  });
});

describe("GET /api/casas/:casaId", () => {
  test("deve mostrar a Casa ao Membro, com o hoje pelo fuso dela", async () => {
    // 23h30 de 9 de março em São Paulo, e já 10 de março em UTC.
    await using testApp = await createTestApp({
      relogio: createRelogioFixo("2026-03-10T02:30:00Z"),
    });
    const { ana } = await criarCasasVizinhas(testApp);

    const response = await verCasa(testApp, ana.cookies, ana.casaId);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: ana.casaId,
      nome: "Casa da Praia",
      fuso: "America/Sao_Paulo",
      papel: "administrador",
      hoje: "2026-03-09",
    });
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe", async () => {
    await using testApp = await createTestApp();
    const { ana, bruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(await verCasa(testApp, bruno.cookies, ana.casaId));
    expectCasaNaoEncontrada(await verCasa(testApp, bruno.cookies, randomUUID()));
    expectCasaNaoEncontrada(await verCasa(testApp, bruno.cookies, "nao-e-uma-casa"));
  });

  test("deve recusar quem não tem sessão, antes de olhar a Casa", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);

    const response = await verCasa(testApp, {}, ana.casaId);

    expect(response.statusCode).toBe(401);
  });
});

describe("PUT /api/casas/:casaId/uso", () => {
  test("deve fazer o Gaveta abrir na Casa usada por último", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);
    await criarCasa(testApp, ana.cookies, "Apartamento");

    const response = await usarCasa(testApp, ana.cookies, ana.casaId);

    expect(response.statusCode).toBe(204);
    expect((await listarCasas(testApp, ana.cookies)).json().ultimaCasaId).toBe(ana.casaId);
  });

  test("deve recusar quem não é Membro, sem mudar a última Casa de ninguém", async () => {
    await using testApp = await createTestApp();
    const { ana, bruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(await usarCasa(testApp, bruno.cookies, ana.casaId));

    expect((await listarCasas(testApp, bruno.cookies)).json().ultimaCasaId).toBe(bruno.casaId);
    expect((await listarCasas(testApp, ana.cookies)).json().ultimaCasaId).toBe(ana.casaId);
  });
});

describe("PUT /api/casas/:casaId", () => {
  test("deve renomear a Casa e mudar o fuso, e o hoje dela segue o fuso novo", async () => {
    // 0h30 de 10 de março em São Paulo, e ainda 9 de março em Manaus.
    await using testApp = await createTestApp({
      relogio: createRelogioFixo("2026-03-10T03:30:00Z"),
    });
    const { ana } = await criarCasasVizinhas(testApp);
    expect((await verCasa(testApp, ana.cookies, ana.casaId)).json().hoje).toBe("2026-03-10");

    const response = await editarCasa(testApp, ana.cookies, ana.casaId, {
      nome: "  Casa do Mato ",
      fuso: "America/Manaus",
    });

    expect(response.statusCode).toBe(200);
    const esperada = {
      id: ana.casaId,
      nome: "Casa do Mato",
      fuso: "America/Manaus",
      papel: "administrador",
      hoje: "2026-03-09",
    };
    expect(response.json()).toEqual(esperada);
    expect((await verCasa(testApp, ana.cookies, ana.casaId)).json()).toEqual(esperada);
  });

  test("deve recusar o nome em branco e o fuso que não é um identificador IANA", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);
    const editar = (dados: object) => editarCasa(testApp, ana.cookies, ana.casaId, dados);

    for (const dados of [
      { nome: "  ", fuso: "America/Manaus" },
      { nome: "Casa do Mato", fuso: "Horário de Brasília" },
      { nome: "Casa do Mato", fuso: "-03:00" },
      { nome: "Casa do Mato", fuso: "" },
      { nome: "Casa do Mato" },
    ]) {
      expect((await editar(dados)).statusCode).toBe(400);
    }

    expect((await verCasa(testApp, ana.cookies, ana.casaId)).json()).toMatchObject({
      nome: "Casa da Praia",
      fuso: "America/Sao_Paulo",
    });
  });

  test("deve recusar o pedido de um Membro", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);
    const carla = await criarMembro(testApp, ana, {
      nome: "Carla Teste",
      email: "carla@exemplo.com",
    });

    const response = await editarCasa(testApp, carla.cookies, ana.casaId, {
      nome: "Casa da Carla",
      fuso: "America/Manaus",
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: codigosDasCasas.soAdministrador });
    expect((await verCasa(testApp, ana.cookies, ana.casaId)).json().nome).toBe("Casa da Praia");
  });

  test("deve deixar intocada a Casa de outra pessoa", async () => {
    await using testApp = await createTestApp();
    const { ana, bruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(
      await editarCasa(testApp, bruno.cookies, ana.casaId, {
        nome: "Casa do Bruno",
        fuso: "America/Manaus",
      }),
    );

    expect((await verCasa(testApp, ana.cookies, ana.casaId)).json().nome).toBe("Casa da Praia");
  });
});

describe("DELETE /api/casas/:casaId", () => {
  test("deve excluir a Casa com todos os registros, para todos os Membros", async () => {
    await using testApp = await createTestApp();
    const ana = await anaConvidaOBruno(testApp);
    const carla = await criarMembro(testApp, ana, {
      nome: "Carla Teste",
      email: "carla@exemplo.com",
    });
    const cozinha = await comodoCriado(testApp, ana, "Cozinha");
    await bemCadastrado(testApp, ana, { nome: "Geladeira", comodoId: cozinha });

    const response = await excluirCasa(testApp, ana.cookies, ana.casaId, " Casa da Praia ");

    expect(response.statusCode).toBe(204);
    expectCasaNaoEncontrada(await verCasa(testApp, ana.cookies, ana.casaId));
    expect((await listarCasas(testApp, carla.cookies)).json()).toEqual({
      casas: [],
      ultimaCasaId: null,
    });
    // O link do Convite que esperava resposta deixa de existir.
    expect((await verConvite(testApp, ana.token)).statusCode).toBe(404);
    // Pela API, a Casa responde 404 com ou sem registros: quem diz que eles se foram é o repositório.
    expect(await createBensDrizzle(testApp.db).forCasa(ana.casaId).todos()).toEqual([]);
    expect(await createComodosDrizzle(testApp.db).forCasa(ana.casaId).todos()).toEqual([]);
  });

  test("deve recusar a exclusão sem o nome da Casa, ou com o nome errado", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);

    const nomeErrado = await excluirCasa(testApp, ana.cookies, ana.casaId, "Casa da praia");
    const semNome = await testApp.app.inject({
      method: "DELETE",
      url: `/api/casas/${ana.casaId}`,
      cookies: ana.cookies,
    });

    expect(nomeErrado.statusCode).toBe(422);
    expect(nomeErrado.json()).toMatchObject({ code: codigosDasCasas.nomeNaoConfere });
    expect(semNome.statusCode).toBe(400);
    expect((await verCasa(testApp, ana.cookies, ana.casaId)).statusCode).toBe(200);
  });

  test("deve recusar o pedido de um Membro", async () => {
    await using testApp = await createTestApp();
    const { ana } = await criarCasasVizinhas(testApp);
    const carla = await criarMembro(testApp, ana, {
      nome: "Carla Teste",
      email: "carla@exemplo.com",
    });

    const response = await excluirCasa(testApp, carla.cookies, ana.casaId, "Casa da Praia");

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: codigosDasCasas.soAdministrador });
    expect((await verCasa(testApp, ana.cookies, ana.casaId)).statusCode).toBe(200);
  });

  test("deve deixar intocada a Casa de outra pessoa", async () => {
    await using testApp = await createTestApp();
    const { ana, bruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(await excluirCasa(testApp, bruno.cookies, ana.casaId, "Casa da Praia"));

    expect((await verCasa(testApp, ana.cookies, ana.casaId)).statusCode).toBe(200);
  });
});

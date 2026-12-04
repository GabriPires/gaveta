import { randomUUID } from "node:crypto";
import { codigosDoAcesso } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";
import { criarUsuarioConfirmado } from "#/test/acesso.ts";
import { criarCasa, criarCasasVizinhas, expectCasaNaoEncontrada } from "#/test/casas.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

function verCasa(testApp: TestApp, cookies: Record<string, string>, casaId: string) {
  return testApp.app.inject({ method: "GET", url: `/api/casas/${casaId}`, cookies });
}

function usarCasa(testApp: TestApp, cookies: Record<string, string>, casaId: string) {
  return testApp.app.inject({ method: "PUT", url: `/api/casas/${casaId}/uso`, cookies });
}

function listarCasas(testApp: TestApp, cookies: Record<string, string>) {
  return testApp.app.inject({ method: "GET", url: "/api/casas", cookies });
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

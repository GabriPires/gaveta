import { codigosDoAcesso, codigosDosMembros } from "@gaveta/shared";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  cookieDeSessao,
  entrar,
  excluirAcesso,
  usuarioDaSessao,
  verExclusaoDoAcesso,
} from "#/test/acesso.ts";
import { bemCadastrado, verBem } from "#/test/bens.ts";
import { criarCasa, criarCasasVizinhas, criarUsuarioComCasa, verCasa } from "#/test/casas.ts";
import {
  ana,
  bruno,
  convidar,
  criarMembro,
  linkDoConvite,
  tokenDoLink,
  verConvite,
} from "#/test/convites.ts";
import { idDoMembro, mudarPapel, papeisDosMembros } from "#/test/membros.ts";
import { createTestApp } from "#/test/test-app.ts";

afterEach(() => {
  vi.useRealTimers();
});

describe("GET /api/acesso/exclusao", () => {
  test("deve dizer o que a exclusão do acesso faria com cada Casa do Usuário", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const sitio = (await criarCasa(testApp, daAna.cookies, "Sítio")).json<{ id: string }>();

    const paraAna = await verExclusaoDoAcesso(testApp, daAna.cookies);

    expect(paraAna.statusCode).toBe(200);
    expect(paraAna.json()).toEqual({
      casas: [
        { id: daAna.casaId, nome: "Casa da Praia", situacao: "ultimo-administrador" },
        { id: sitio.id, nome: "Sítio", situacao: "sozinho" },
      ],
    });
    expect((await verExclusaoDoAcesso(testApp, doBruno.cookies)).json()).toEqual({
      casas: [{ id: daAna.casaId, nome: "Casa da Praia", situacao: "livre" }],
    });
  });

  test("deve recusar quem não tem sessão", async () => {
    await using testApp = await createTestApp();

    expect((await verExclusaoDoAcesso(testApp, {})).statusCode).toBe(401);
  });
});

describe("POST /api/auth/excluir-acesso", () => {
  test("deve excluir o acesso, tirar o Usuário das Casas e manter os registros com o nome dele", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const outroAparelho = cookieDeSessao(await entrar(testApp, bruno.email));
    const furadeira = await bemCadastrado(
      testApp,
      { ...doBruno, casaId: daAna.casaId },
      { nome: "Furadeira" },
    );

    const response = await excluirAcesso(testApp, doBruno.cookies);

    expect(response.statusCode).toBe(200);
    // O cookie deste aparelho sai junto, e as sessões acabam em todos.
    expect(Object.values(cookieDeSessao(response))).toEqual([""]);
    expect(await usuarioDaSessao(testApp, doBruno.cookies)).toBeNull();
    expect(await usuarioDaSessao(testApp, outroAparelho)).toBeNull();
    expect((await entrar(testApp, bruno.email)).statusCode).toBe(401);
    expect(await papeisDosMembros(testApp, daAna)).toEqual({ "Ana Teste": "administrador" });
    expect((await verBem(testApp, daAna.cookies, daAna.casaId, furadeira)).json()).toMatchObject({
      nome: "Furadeira",
      autoria: {
        criadoPor: { nome: "Bruno Teste" },
        alteradoPor: { nome: "Bruno Teste" },
      },
    });
  });

  test("deve recusar o último Administrador de uma Casa com outros Membros até ele promover alguém", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = { ...(await criarMembro(testApp, daAna, bruno)), casaId: daAna.casaId };

    const recusada = await excluirAcesso(testApp, daAna.cookies);

    expect(recusada.statusCode).toBe(409);
    expect(recusada.json()).toMatchObject({ code: codigosDosMembros.ultimoAdministrador });
    expect(await papeisDosMembros(testApp, daAna)).toEqual({
      "Ana Teste": "administrador",
      "Bruno Teste": "membro",
    });

    const idDoBruno = await idDoMembro(testApp, daAna, bruno.email);
    await mudarPapel(testApp, daAna.cookies, daAna.casaId, idDoBruno, "administrador");
    expect((await excluirAcesso(testApp, daAna.cookies)).statusCode).toBe(200);
    expect(await papeisDosMembros(testApp, doBruno)).toEqual({ "Bruno Teste": "administrador" });
  });

  test("deve excluir junto a Casa em que o Usuário está sozinho, só depois de confirmada", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    await convidar(testApp, daAna.cookies, daAna.casaId, bruno.email);
    const token = tokenDoLink(linkDoConvite(testApp, bruno.email));

    const semConfirmar = await excluirAcesso(testApp, daAna.cookies);

    expect(semConfirmar.statusCode).toBe(409);
    expect(semConfirmar.json()).toMatchObject({ code: codigosDoAcesso.casasPorConfirmar });
    expect((await verCasa(testApp, daAna.cookies, daAna.casaId)).statusCode).toBe(200);

    const confirmada = await excluirAcesso(testApp, daAna.cookies, {
      casasConfirmadas: [daAna.casaId],
    });
    expect(confirmada.statusCode).toBe(200);
    // Com a Casa, foi embora o Convite dela: o link não abre mais.
    expect((await verConvite(testApp, token)).statusCode).toBe(404);
  });

  test("deve manter o Convite que o Usuário mandou, com o nome dele, para a Casa que continua", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    await criarMembro(testApp, daAna, bruno);
    const idDoBruno = await idDoMembro(testApp, daAna, bruno.email);
    await mudarPapel(testApp, daAna.cookies, daAna.casaId, idDoBruno, "administrador");
    await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");
    const token = tokenDoLink(linkDoConvite(testApp, "carla@exemplo.com"));

    expect((await excluirAcesso(testApp, daAna.cookies)).statusCode).toBe(200);

    expect((await verConvite(testApp, token)).json()).toMatchObject({
      situacao: "pendente",
      convidadoPor: { nome: "Ana Teste" },
    });
  });

  test("deve deixar intocada a Casa de outra pessoa, mesmo confirmada no pedido", async () => {
    await using testApp = await createTestApp();
    const vizinhas = await criarCasasVizinhas(testApp);

    const response = await excluirAcesso(testApp, vizinhas.bruno.cookies, {
      casasConfirmadas: [vizinhas.bruno.casaId, vizinhas.ana.casaId],
    });

    expect(response.statusCode).toBe(200);
    expect(await papeisDosMembros(testApp, vizinhas.ana)).toEqual({ "Ana Teste": "administrador" });
  });

  test("deve recusar a senha errada ou em branco, sem mudar nada", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const casasConfirmadas = [daAna.casaId];

    const errada = await excluirAcesso(testApp, daAna.cookies, {
      senha: "outra-senha-123",
      casasConfirmadas,
    });
    const emBranco = await excluirAcesso(testApp, daAna.cookies, { senha: "", casasConfirmadas });

    expect(errada.statusCode).toBe(400);
    expect(errada.json()).toMatchObject({ code: "INVALID_PASSWORD" });
    expect(emBranco.statusCode).toBe(400);
    expect((await verCasa(testApp, daAna.cookies, daAna.casaId)).statusCode).toBe(200);
  });

  test("deve barrar por 5 minutos quem erra a senha 5 vezes seguidas", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T12:00:00Z") });
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const casasConfirmadas = [daAna.casaId];
    for (let tentativa = 1; tentativa <= 5; tentativa += 1) {
      const errada = { senha: `senha-errada-${tentativa}`, casasConfirmadas };
      expect((await excluirAcesso(testApp, daAna.cookies, errada)).statusCode).toBe(400);
    }

    expect((await excluirAcesso(testApp, daAna.cookies, { casasConfirmadas })).statusCode).toBe(
      429,
    );

    vi.setSystemTime(Date.now() + 5 * 60 * 1000 + 1000);
    expect((await excluirAcesso(testApp, daAna.cookies, { casasConfirmadas })).statusCode).toBe(
      200,
    );
  });

  test("deve recusar quem não tem sessão", async () => {
    await using testApp = await createTestApp();

    expect((await excluirAcesso(testApp, {})).statusCode).toBe(401);
  });
});

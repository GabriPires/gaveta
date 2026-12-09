import { codigosDasCasas, codigosDosConvites } from "@gaveta/shared";
import { describe, expect, test } from "vitest";
import { criarUsuarioConfirmado } from "#/test/acesso.ts";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import {
  aceitarConvite,
  ana,
  anaConvidaOBruno,
  bruno,
  cancelarConvite,
  convidar,
  criarMembro,
  linkDoConvite,
  listarConvites,
  reenviarConvite,
  tokenDoLink,
  verConvite,
} from "#/test/convites.ts";
import { createTestApp } from "#/test/test-app.ts";

describe("POST /api/casas/:casaId/convites", () => {
  test("deve convidar por e-mail e mandar ao convidado o link do Convite, que vale 7 dias", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await criarUsuarioComCasa(testApp, ana);

    const response = await convidar(testApp, cookies, casaId, " Bruno@Exemplo.com ");

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      id: expect.any(String),
      email: "bruno@exemplo.com",
      enviadoEm: "2026-03-10T12:00:00Z",
      expiraEm: "2026-03-17T12:00:00Z",
      situacao: "pendente",
    });
    const email = testApp.envioDeEmail.enviados.at(-1);
    expect(email).toMatchObject({
      para: "bruno@exemplo.com",
      assunto: "Convite para “Casa da Praia” no Gaveta",
    });
    expect(email?.texto).toContain(
      "Ana Teste convidou você para participar da Casa “Casa da Praia”",
    );
    const link = linkDoConvite(testApp, "bruno@exemplo.com");
    expect(link.origin + link.pathname).toBe("http://gaveta.test/convite");
    expect(tokenDoLink(link)).toMatch(/^[\w-]{43}$/);
  });

  test("deve recusar o pedido de um Membro, que não é Administrador", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);

    const response = await convidar(testApp, doBruno.cookies, daAna.casaId, "carla@exemplo.com");

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({
      code: codigosDasCasas.soAdministrador,
      message: "Só quem administra a Casa pode fazer isso.",
    });
    expect(testApp.envioDeEmail.enviados.map((e) => e.para)).not.toContain("carla@exemplo.com");
  });

  test("deve recusar o e-mail que já tem um Convite aberto na Casa", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await anaConvidaOBruno(testApp);

    const response = await convidar(testApp, cookies, casaId, "BRUNO@exemplo.com");

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: codigosDosConvites.conviteAberto });
  });

  test("deve recusar o e-mail de quem já é Membro da Casa", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    await criarMembro(testApp, daAna, bruno);

    const response = await convidar(testApp, daAna.cookies, daAna.casaId, bruno.email);

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: codigosDosConvites.jaEMembro });
  });

  test("deve recusar o e-mail inválido", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await criarUsuarioComCasa(testApp, ana);

    const response = await convidar(testApp, cookies, casaId, "bruno@");

    expect(response.statusCode).toBe(400);
    expect(testApp.envioDeEmail.enviados.map((e) => e.para)).not.toContain("bruno@");
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe, sem convidar", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);

    expectCasaNaoEncontrada(
      await convidar(testApp, doBruno.cookies, daAna.casaId, "carla@exemplo.com"),
    );
    expect(testApp.envioDeEmail.enviados.map((e) => e.para)).not.toContain("carla@exemplo.com");
  });
});

describe("GET /api/casas/:casaId/convites", () => {
  test("deve listar os Convites abertos, do envio mais recente ao mais antigo, com os expirados marcados", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await anaConvidaOBruno(testApp);
    testApp.relogio.avancar({ hours: 7 * 24 });
    await convidar(testApp, cookies, casaId, "carla@exemplo.com");

    const response = await listarConvites(testApp, cookies, casaId);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      convites: [
        {
          id: expect.any(String),
          email: "carla@exemplo.com",
          enviadoEm: "2026-03-17T12:00:00Z",
          expiraEm: "2026-03-24T12:00:00Z",
          situacao: "pendente",
        },
        {
          id: expect.any(String),
          email: "bruno@exemplo.com",
          enviadoEm: "2026-03-10T12:00:00Z",
          expiraEm: "2026-03-17T12:00:00Z",
          situacao: "expirado",
        },
      ],
    });
  });

  test("deve recusar o Membro, que não é Administrador", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);

    const response = await listarConvites(testApp, doBruno.cookies, daAna.casaId);

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: codigosDasCasas.soAdministrador });
  });

  test("deve responder a quem não é Membro como a uma Casa que não existe", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");

    expectCasaNaoEncontrada(await listarConvites(testApp, doBruno.cookies, daAna.casaId));
    expect((await listarConvites(testApp, doBruno.cookies, doBruno.casaId)).json()).toEqual({
      convites: [],
    });
  });
});

describe("POST /api/casas/:casaId/convites/:conviteId/reenvio", () => {
  test("deve mandar um link novo, com o prazo renovado, e o anterior deixa de valer", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId, conviteId, token: anterior } = await anaConvidaOBruno(testApp);
    testApp.relogio.avancar({ hours: 8 * 24 });

    const response = await reenviarConvite(testApp, cookies, casaId, conviteId);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: conviteId,
      email: "bruno@exemplo.com",
      enviadoEm: "2026-03-18T12:00:00Z",
      expiraEm: "2026-03-25T12:00:00Z",
      situacao: "pendente",
    });
    const novo = tokenDoLink(linkDoConvite(testApp, bruno.email));
    expect(novo).not.toBe(anterior);
    expect((await verConvite(testApp, anterior)).statusCode).toBe(404);
    expect((await verConvite(testApp, novo)).json()).toMatchObject({ situacao: "pendente" });
  });

  test("deve recusar o Membro, que não é Administrador", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const convite = await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");

    const response = await reenviarConvite(
      testApp,
      doBruno.cookies,
      daAna.casaId,
      convite.json<{ id: string }>().id,
    );

    expect(response.statusCode).toBe(403);
  });

  test("deve deixar intocado o Convite de outra Casa, pedido pela Casa de quem pede", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const convite = await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");
    const token = tokenDoLink(linkDoConvite(testApp, "carla@exemplo.com"));
    const conviteId = convite.json<{ id: string }>().id;

    const pelaCasaDoBruno = await reenviarConvite(
      testApp,
      doBruno.cookies,
      doBruno.casaId,
      conviteId,
    );

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toEqual({
      code: codigosDosConvites.conviteNaoEncontrado,
      message: "Convite não encontrado.",
    });
    expectCasaNaoEncontrada(
      await reenviarConvite(testApp, doBruno.cookies, daAna.casaId, conviteId),
    );
    expect((await verConvite(testApp, token)).json()).toMatchObject({ situacao: "pendente" });
  });
});

describe("DELETE /api/casas/:casaId/convites/:conviteId", () => {
  test("deve cancelar o Convite, que sai da lista, e o link passa a recusar o aceite", async () => {
    await using testApp = await createTestApp();
    const doBruno = await criarUsuarioConfirmado(testApp, bruno);
    const { cookies, casaId, conviteId, token } = await anaConvidaOBruno(testApp);

    const response = await cancelarConvite(testApp, cookies, casaId, conviteId);

    expect(response.statusCode).toBe(204);
    expect((await listarConvites(testApp, cookies, casaId)).json()).toEqual({ convites: [] });
    expect((await verConvite(testApp, token)).json()).toMatchObject({ situacao: "cancelado" });
    const aceite = await aceitarConvite(testApp, doBruno.cookies, token);
    expect(aceite.statusCode).toBe(410);
    expect(aceite.json()).toEqual({
      code: codigosDosConvites.conviteCancelado,
      message: "Este Convite foi cancelado.",
    });
  });

  test("deve recusar o Membro, que não é Administrador", async () => {
    await using testApp = await createTestApp();
    const daAna = await criarUsuarioComCasa(testApp, ana);
    const doBruno = await criarMembro(testApp, daAna, bruno);
    const convite = await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");

    const response = await cancelarConvite(
      testApp,
      doBruno.cookies,
      daAna.casaId,
      convite.json<{ id: string }>().id,
    );

    expect(response.statusCode).toBe(403);
    expect(
      (await listarConvites(testApp, daAna.cookies, daAna.casaId)).json().convites,
    ).toHaveLength(1);
  });

  test("deve deixar intocado o Convite de outra Casa, pedido pela Casa de quem pede", async () => {
    await using testApp = await createTestApp();
    const { ana: daAna, bruno: doBruno } = await criarCasasVizinhas(testApp);
    const convite = await convidar(testApp, daAna.cookies, daAna.casaId, "carla@exemplo.com");
    const conviteId = convite.json<{ id: string }>().id;

    const pelaCasaDoBruno = await cancelarConvite(
      testApp,
      doBruno.cookies,
      doBruno.casaId,
      conviteId,
    );

    expect(pelaCasaDoBruno.statusCode).toBe(404);
    expect(pelaCasaDoBruno.json()).toMatchObject({ code: codigosDosConvites.conviteNaoEncontrado });
    expectCasaNaoEncontrada(
      await cancelarConvite(testApp, doBruno.cookies, daAna.casaId, conviteId),
    );
    expect(
      (await listarConvites(testApp, daAna.cookies, daAna.casaId)).json().convites,
    ).toHaveLength(1);
  });

  test("deve responder 404 ao id que não é de Convite nenhum", async () => {
    await using testApp = await createTestApp();
    const { cookies, casaId } = await criarUsuarioComCasa(testApp, ana);

    const response = await cancelarConvite(testApp, cookies, casaId, "nao-e-um-convite");

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: codigosDosConvites.conviteNaoEncontrado });
  });
});

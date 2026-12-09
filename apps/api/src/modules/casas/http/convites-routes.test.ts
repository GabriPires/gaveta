import { createHash } from "node:crypto";
import { Writable } from "node:stream";
import { codigosDasCasas, codigosDosConvites } from "@gaveta/shared";
import { pino } from "pino";
import { describe, expect, test } from "vitest";
import { convite as tabelaDoConvite } from "#/modules/casas/repository/schema.ts";
import {
  cadastrar,
  cookieDeSessao,
  criarUsuarioConfirmado,
  entrar,
  linkDeConfirmacao,
} from "#/test/acesso.ts";
import { criarCasasVizinhas, criarUsuarioComCasa, expectCasaNaoEncontrada } from "#/test/casas.ts";
import {
  aceitarConvite,
  cadastrarPeloConvite,
  cancelarConvite,
  convidar,
  criarMembro,
  linkDoConvite,
  listarConvites,
  reenviarConvite,
  tokenDoLink,
  verConvite,
} from "#/test/convites.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

const ana = { nome: "Ana Teste", email: "ana@exemplo.com" };
const bruno = { nome: "Bruno Teste", email: "bruno@exemplo.com" };

/** A Ana, com a Casa da Praia, convida o Bruno. Devolve o token do link que ele recebeu. */
async function anaConvidaOBruno(testApp: TestApp) {
  const daAna = await criarUsuarioComCasa(testApp, ana);
  const response = await convidar(testApp, daAna.cookies, daAna.casaId, bruno.email);
  expect(response.statusCode).toBe(201);
  const token = tokenDoLink(linkDoConvite(testApp, bruno.email));
  return { ...daAna, token, conviteId: response.json<{ id: string }>().id };
}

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

describe("GET /api/convites/:token", () => {
  test("deve mostrar o Convite a quem tem o link, sem sessão", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);

    const response = await verConvite(testApp, token);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      casa: { nome: "Casa da Praia" },
      convidadoPor: { nome: "Ana Teste" },
      email: "bruno@exemplo.com",
      situacao: "pendente",
      expiraEm: "2026-03-17T12:00:00Z",
      temAcesso: false,
    });
  });

  test("deve dizer quando o convidado já tem acesso ao Gaveta", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, bruno);
    const { token } = await anaConvidaOBruno(testApp);

    expect((await verConvite(testApp, token)).json()).toMatchObject({ temAcesso: true });
  });

  test("deve mostrar o Convite como expirado quando se passam 7 dias do envio", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);

    testApp.relogio.avancar({ hours: 7 * 24 - 1 });
    const naVespera = await verConvite(testApp, token);
    testApp.relogio.avancar({ hours: 1 });
    const noPrazo = await verConvite(testApp, token);

    expect(naVespera.json()).toMatchObject({ situacao: "pendente" });
    expect(noPrazo.json()).toMatchObject({ situacao: "expirado" });
  });

  test("deve responder 404 ao token que não é de Convite nenhum", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);

    const response = await verConvite(testApp, `${token}x`);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      code: codigosDosConvites.conviteNaoEncontrado,
      message: "Convite não encontrado.",
    });
  });

  test("deve deixar o token do link fora dos logs", async () => {
    const linhas: string[] = [];
    const destino = new Writable({
      write(chunk, _encoding, done) {
        linhas.push(String(chunk));
        done();
      },
    });
    await using testApp = await createTestApp({ logger: pino({ level: "info" }, destino) });
    const { token } = await anaConvidaOBruno(testApp);

    await verConvite(testApp, token);
    await aceitarConvite(testApp, {}, token);

    const logs = linhas.join("");
    expect(logs).toContain("/api/convites/:token");
    expect(logs).toContain("/api/convites/:token/aceite");
    expect(logs).not.toContain(token);
  });

  test("deve guardar no banco só o hash do token, e nunca o token", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);

    const linhas = await testApp.db.select().from(tabelaDoConvite);

    expect(linhas).toHaveLength(1);
    expect(linhas[0]?.tokenHash).toBe(createHash("sha256").update(token).digest("hex"));
    expect(JSON.stringify(linhas)).not.toContain(token);
  });
});

function listarCasas(testApp: TestApp, cookies: Record<string, string>) {
  return testApp.app.inject({ method: "GET", url: "/api/casas", cookies });
}

describe("POST /api/auth/sign-up/email, com Convite", () => {
  test("deve liberar o cadastro de quem tem Convite pendente, mesmo fora da Lista de permitidos", async () => {
    await using testApp = await createTestApp();
    await anaConvidaOBruno(testApp);

    const response = await cadastrar(testApp, bruno);

    expect(response.statusCode).toBe(200);
    expect(linkDeConfirmacao(testApp, bruno.email).pathname).toBe("/confirmar-email");
  });

  test("deve criar o acesso pelo link já com o e-mail confirmado, sem mandar a confirmação", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);
    const enviadosAntes = testApp.envioDeEmail.enviados.length;

    const response = await cadastrarPeloConvite(testApp, token, bruno);

    expect(response.statusCode).toBe(200);
    expect(testApp.envioDeEmail.enviados).toHaveLength(enviadosAntes);
    expect((await entrar(testApp, bruno.email)).statusCode).toBe(200);
  });

  test("deve recusar o cadastro pelo link de um Convite expirado", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);
    testApp.relogio.avancar({ hours: 7 * 24 });

    const response = await cadastrarPeloConvite(testApp, token, bruno);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "CADASTRO_SO_POR_CONVITE" });
  });
});

describe("POST /api/convites/:token/aceite", () => {
  test("deve fazer Membro quem cria o acesso pelo link, e a Casa passa a aparecer para ele", async () => {
    await using testApp = await createTestApp();
    const { token, casaId } = await anaConvidaOBruno(testApp);
    await cadastrarPeloConvite(testApp, token, bruno);
    const cookies = cookieDeSessao(await entrar(testApp, bruno.email));

    const response = await aceitarConvite(testApp, cookies, token);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ casaId });
    expect((await listarCasas(testApp, cookies)).json()).toEqual({
      casas: [{ id: casaId, nome: "Casa da Praia", papel: "membro" }],
      ultimaCasaId: null,
    });
    expect((await verConvite(testApp, token)).json()).toMatchObject({ situacao: "aceito" });
  });

  test("deve fazer Membro quem já tinha acesso e entra com o mesmo e-mail, somando a Casa às dele", async () => {
    await using testApp = await createTestApp();
    const doBruno = await criarUsuarioComCasa(testApp, bruno, "Apartamento");
    const { token, casaId } = await anaConvidaOBruno(testApp);

    const response = await aceitarConvite(testApp, doBruno.cookies, token);

    expect(response.statusCode).toBe(200);
    expect((await listarCasas(testApp, doBruno.cookies)).json().casas).toEqual([
      { id: doBruno.casaId, nome: "Apartamento", papel: "administrador" },
      { id: casaId, nome: "Casa da Praia", papel: "membro" },
    ]);
  });

  test("deve recusar quem entrou com outro e-mail, sem fazer dele Membro", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Carla Teste",
      email: "carla@exemplo.com",
    });

    const response = await aceitarConvite(testApp, cookies, token);

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: codigosDosConvites.conviteDeOutroEmail });
    expect((await listarCasas(testApp, cookies)).json().casas).toEqual([]);
    expect((await verConvite(testApp, token)).json()).toMatchObject({ situacao: "pendente" });
  });

  test("deve recusar o Convite já aceito", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);
    await cadastrarPeloConvite(testApp, token, bruno);
    const cookies = cookieDeSessao(await entrar(testApp, bruno.email));
    await aceitarConvite(testApp, cookies, token);

    const response = await aceitarConvite(testApp, cookies, token);

    expect(response.statusCode).toBe(410);
    expect(response.json()).toEqual({
      code: codigosDosConvites.conviteAceito,
      message: "Este Convite já foi aceito.",
    });
  });

  test("deve recusar o Convite expirado, sem fazer Membro quem tem o link", async () => {
    await using testApp = await createTestApp();
    const doBruno = await criarUsuarioConfirmado(testApp, bruno);
    const { token } = await anaConvidaOBruno(testApp);
    testApp.relogio.avancar({ hours: 7 * 24 });

    const response = await aceitarConvite(testApp, doBruno.cookies, token);

    expect(response.statusCode).toBe(410);
    expect(response.json()).toEqual({
      code: codigosDosConvites.conviteExpirado,
      message: "Este Convite expirou. Peça a quem convidou você para reenviá-lo.",
    });
    expect((await listarCasas(testApp, doBruno.cookies)).json().casas).toEqual([]);
  });

  test("deve responder 404 ao token que não é de Convite nenhum", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);
    const { cookies } = await criarUsuarioConfirmado(testApp, bruno);

    const response = await aceitarConvite(testApp, cookies, `${token}x`);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: codigosDosConvites.conviteNaoEncontrado });
  });

  test("deve recusar quem não tem sessão", async () => {
    await using testApp = await createTestApp();
    const { token } = await anaConvidaOBruno(testApp);

    expect((await aceitarConvite(testApp, {}, token)).statusCode).toBe(401);
  });
});

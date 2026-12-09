import { createHash } from "node:crypto";
import { Writable } from "node:stream";
import { codigosDosConvites } from "@gaveta/shared";
import { pino } from "pino";
import { describe, expect, test } from "vitest";
import { convite as tabelaDoConvite } from "#/modules/casas/repository/schema.ts";
import { cookieDeSessao, criarUsuarioConfirmado, entrar } from "#/test/acesso.ts";
import { criarUsuarioComCasa } from "#/test/casas.ts";
import {
  aceitarConvite,
  anaConvidaOBruno,
  bruno,
  cadastrarPeloConvite,
  verConvite,
} from "#/test/convites.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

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

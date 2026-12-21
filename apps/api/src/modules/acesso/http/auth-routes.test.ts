import { codigosDoAcesso } from "@gaveta/shared";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { Email } from "#/email/envio-de-email.ts";
import { verification } from "#/modules/acesso/repository/schema.ts";
import {
  cadastrar,
  confirmarEmail,
  cookieDeSessao,
  criarNovaSenha,
  criarUsuarioConfirmado,
  entrar,
  linkDeConfirmacao,
  linkDeNovaSenha,
  pedirNovaSenha,
  senhaDeTeste,
  trocarSenha,
  usuarioDaSessao,
} from "#/test/acesso.ts";
import { anaConvidaOBruno, bruno, cadastrarPeloConvite } from "#/test/convites.ts";
import { capturarLogs } from "#/test/logs.ts";
import { createTestApp, type TestApp } from "#/test/test-app.ts";

const trintaDiasEmSegundos = 30 * 24 * 60 * 60;

// O Better Auth lê a hora do sistema, e não do Relógio: nos testes de duração
// da sessão e do limite de tentativas, o tempo anda pelo vi.setSystemTime.
afterEach(() => {
  vi.useRealTimers();
});

function pararORelogioDoSistema() {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T12:00:00Z") });
}

function avancarORelogioDoSistema({ dias = 0, minutos = 0 }) {
  vi.setSystemTime(Date.now() + (dias * 24 * 60 + minutos) * 60 * 1000);
}

function sair(testApp: TestApp, cookies: Record<string, string>) {
  return testApp.app.inject({
    method: "POST",
    url: "/api/auth/sign-out",
    headers: { origin: testApp.baseUrl },
    cookies,
  });
}

describe("POST /api/auth/sign-up/email", () => {
  test("deve recusar o e-mail fora da Lista de permitidos, dizendo que o cadastro é só por convite", async () => {
    await using testApp = await createTestApp();

    const response = await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      code: codigosDoAcesso.cadastroSoPorConvite,
      message: "O cadastro no Gaveta é só por convite.",
    });
    expect(testApp.envioDeEmail.enviados).toEqual([]);
  });

  test("deve aceitar o e-mail da Lista de permitidos e mandar o link de confirmação", async () => {
    await using testApp = await createTestApp();
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");

    const response = await cadastrar(testApp, { nome: "Ana Teste", email: "Ana@Exemplo.com" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      user: { name: "Ana Teste", email: "ana@exemplo.com" },
    });
    // Sem sessão até confirmar o e-mail.
    expect(response.cookies.filter((c) => c.name.endsWith("session_token"))).toEqual([]);
    const link = linkDeConfirmacao(testApp, "ana@exemplo.com");
    expect(link.origin + link.pathname).toBe("http://gaveta.test/confirmar-email");
    expect(link.searchParams.get("token")).toBeTruthy();
  });
});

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

describe("GET /api/auth/verify-email", () => {
  test("deve confirmar o e-mail pelo link capturado e já deixar o Usuário com sessão", async () => {
    await using testApp = await createTestApp();
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await confirmarEmail(testApp, linkDeConfirmacao(testApp, "ana@exemplo.com"));

    expect(response.statusCode).toBe(200);
    expect(await usuarioDaSessao(testApp, cookieDeSessao(response))).toMatchObject({
      name: "Ana Teste",
      email: "ana@exemplo.com",
    });
    expect((await entrar(testApp, "ana@exemplo.com")).statusCode).toBe(200);
  });

  test("deve aceitar o link usado de novo sem abrir outra sessão", async () => {
    await using testApp = await createTestApp();
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const link = linkDeConfirmacao(testApp, "ana@exemplo.com");
    await confirmarEmail(testApp, link);

    const response = await confirmarEmail(testApp, link);

    expect(response.statusCode).toBe(200);
    expect(response.cookies).toEqual([]);
  });

  test("deve deixar o token do link fora dos logs", async () => {
    const { logger, logs } = capturarLogs();
    await using testApp = await createTestApp({ logger });
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const link = linkDeConfirmacao(testApp, "ana@exemplo.com");

    await confirmarEmail(testApp, link);

    expect(logs()).toContain("/api/auth/verify-email");
    expect(logs()).not.toContain(link.searchParams.get("token"));
  });

  test("deve recusar um link com o token adulterado", async () => {
    await using testApp = await createTestApp();
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const link = linkDeConfirmacao(testApp, "ana@exemplo.com");
    link.searchParams.set("token", `${link.searchParams.get("token")}x`);

    const response = await confirmarEmail(testApp, link);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "INVALID_TOKEN" });
    expect(response.cookies).toEqual([]);
  });
});

describe("POST /api/auth/sign-in/email", () => {
  test("deve recusar a entrada antes da confirmação do e-mail e mandar um novo link", async () => {
    await using testApp = await createTestApp();
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await entrar(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "EMAIL_NOT_VERIFIED" });
    expect(response.cookies).toEqual([]);
    expect(testApp.envioDeEmail.enviados).toHaveLength(2);
    expect(
      (await confirmarEmail(testApp, linkDeConfirmacao(testApp, "ana@exemplo.com"))).statusCode,
    ).toBe(200);
  });
});

describe("POST /api/auth/sign-in/email, com o e-mail confirmado", () => {
  test("deve entrar e deixar um cookie de sessão httpOnly de 30 dias, sem Secure no http", async () => {
    await using testApp = await createTestApp({ baseUrl: "http://192.168.0.10:3000" });
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await entrar(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(200);
    const cookie = response.cookies.find((c) => c.name === "gaveta.session_token");
    expect(cookie).toMatchObject({ httpOnly: true, maxAge: trintaDiasEmSegundos, path: "/" });
    expect(cookie?.secure).toBeFalsy();
    expect(await usuarioDaSessao(testApp, cookieDeSessao(response))).toMatchObject({
      email: "ana@exemplo.com",
    });
  });

  test("deve marcar o cookie de sessão como Secure quando o endereço base é https", async () => {
    await using testApp = await createTestApp({ baseUrl: "https://gaveta.example.com" });
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await entrar(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(200);
    expect(response.cookies.find((c) => c.name.endsWith("gaveta.session_token"))).toMatchObject({
      httpOnly: true,
      secure: true,
    });
  });

  test("deve recusar a senha errada sem dizer se o e-mail existe", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const senhaErrada = await entrar(testApp, "ana@exemplo.com", "senha-errada-123");
    const emailDesconhecido = await entrar(testApp, "bruno@exemplo.com", senhaDeTeste);

    expect(senhaErrada.statusCode).toBe(401);
    expect(senhaErrada.json()).toMatchObject({ code: "INVALID_EMAIL_OR_PASSWORD" });
    expect(emailDesconhecido.statusCode).toBe(401);
    expect(emailDesconhecido.json()).toMatchObject({ code: "INVALID_EMAIL_OR_PASSWORD" });
  });

  test("deve barrar por 5 minutos quem erra a senha 5 vezes seguidas", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      expect((await entrar(testApp, "ana@exemplo.com", "senha-errada-123")).statusCode).toBe(401);
    }
    const barrada = await entrar(testApp, "ana@exemplo.com");
    avancarORelogioDoSistema({ minutos: 4 });
    const aindaBarrada = await entrar(testApp, "ana@exemplo.com");
    avancarORelogioDoSistema({ minutos: 1 });
    const liberada = await entrar(testApp, "ana@exemplo.com");

    expect(barrada.statusCode).toBe(429);
    expect(aindaBarrada.statusCode).toBe(429);
    expect(liberada.statusCode).toBe(200);
  });

  test("deve contar as tentativas de cada IP à parte", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      await entrar(testApp, "ana@exemplo.com", "senha-errada-123");
    }

    // Outro aparelho, atrás do mesmo proxy.
    const outroIp = await testApp.app.inject({
      method: "POST",
      url: "/api/auth/sign-in/email",
      headers: { origin: testApp.baseUrl, "x-forwarded-for": "192.168.0.23" },
      payload: { email: "ana@exemplo.com", password: senhaDeTeste },
    });

    expect((await entrar(testApp, "ana@exemplo.com")).statusCode).toBe(429);
    expect(outroIp.statusCode).toBe(200);
  });

  test("deve contar pelo IP que o proxy viu, e não pelo que o cliente escreveu", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const tentar = (xForwardedFor: string, senha: string) =>
      testApp.app.inject({
        method: "POST",
        url: "/api/auth/sign-in/email",
        headers: { origin: testApp.baseUrl, "x-forwarded-for": xForwardedFor },
        payload: { email: "ana@exemplo.com", password: senha },
      });
    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      await tentar("192.168.0.23", "senha-errada-123");
    }

    // O cliente escreveu um IP inventado, e o proxy acrescentou o de verdade.
    const response = await tentar("203.0.113.9, 192.168.0.23", senhaDeTeste);

    expect(response.statusCode).toBe(429);
  });
});

describe("POST /api/auth/sign-out", () => {
  test("deve encerrar a sessão e apagar o cookie", async () => {
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });

    const response = await sair(testApp, cookies);

    expect(response.statusCode).toBe(200);
    expect(response.cookies.find((c) => c.name === "gaveta.session_token")).toMatchObject({
      value: "",
      maxAge: 0,
    });
    expect(await usuarioDaSessao(testApp, cookies)).toBeNull();
  });

  test("deve encerrar só a sessão do aparelho que saiu", async () => {
    await using testApp = await createTestApp();
    const celular = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });
    const desktop = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));

    await sair(testApp, celular.cookies);

    expect(await usuarioDaSessao(testApp, celular.cookies)).toBeNull();
    expect(await usuarioDaSessao(testApp, desktop)).toMatchObject({ email: "ana@exemplo.com" });
  });
});

describe("POST /api/auth/request-password-reset", () => {
  test("deve mandar por e-mail o link para criar uma nova senha", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await pedirNovaSenha(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(200);
    const link = linkDeNovaSenha(testApp, "ana@exemplo.com");
    expect(link.origin + link.pathname).toBe("http://gaveta.test/nova-senha");
    expect(link.searchParams.get("token")).toBeTruthy();
  });

  test("deve responder igual, exista o e-mail ou não, e mandar e-mail só para quem existe", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const enviadosAntes = testApp.envioDeEmail.enviados.length;

    const existente = await pedirNovaSenha(testApp, "ana@exemplo.com");
    const desconhecido = await pedirNovaSenha(testApp, "bruno@exemplo.com");

    expect(desconhecido.statusCode).toBe(existente.statusCode);
    expect(desconhecido.json()).toEqual(existente.json());
    expect(testApp.envioDeEmail.enviados.slice(enviadosAntes).map((e) => e.para)).toEqual([
      "ana@exemplo.com",
    ]);
  });

  test("deve guardar no banco só o hash do token do link, para quem lê o banco não trocar a senha", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    await pedirNovaSenha(testApp, "ana@exemplo.com");

    const token = linkDeNovaSenha(testApp, "ana@exemplo.com").searchParams.get("token") ?? "";
    const guardados = await testApp.db.select().from(verification);
    expect(guardados).toHaveLength(1);
    expect(JSON.stringify(guardados)).not.toContain(token);
  });

  test("deve barrar por 1 minuto quem pede o link 3 vezes seguidas, sem mandar mais e-mails", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    for (let pedido = 1; pedido <= 3; pedido++) {
      expect((await pedirNovaSenha(testApp, "ana@exemplo.com")).statusCode).toBe(200);
    }
    const barrado = await pedirNovaSenha(testApp, "ana@exemplo.com");
    const emailsAteAqui = testApp.envioDeEmail.enviados.length;
    avancarORelogioDoSistema({ minutos: 1 });
    const liberado = await pedirNovaSenha(testApp, "ana@exemplo.com");

    expect(barrado.statusCode).toBe(429);
    expect(emailsAteAqui).toBe(4); // a confirmação do cadastro e os 3 links
    expect(liberado.statusCode).toBe(200);
  });

  test("deve responder sem esperar o envio do e-mail, para a demora não dizer se o e-mail existe", async () => {
    const enviados: Email[] = [];
    await using testApp = await createTestApp({
      envioDeEmail: {
        enviados,
        // Um SMTP que nunca responde ao e-mail de nova senha.
        enviar: async (email) => {
          enviados.push(email);
          if (email.assunto === "Crie uma nova senha no Gaveta") await new Promise(() => {});
        },
      },
    });
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await pedirNovaSenha(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(200);
    expect(linkDeNovaSenha(testApp, "ana@exemplo.com").pathname).toBe("/nova-senha");
  });

  test("deve responder igual quando o e-mail não sai, e registrar a falha nos logs", async () => {
    const { logger, logs } = capturarLogs();
    await using testApp = await createTestApp({
      logger,
      envioDeEmail: {
        enviados: [],
        enviar: async (email) => {
          if (email.assunto === "Crie uma nova senha no Gaveta") throw new Error("SMTP fora do ar");
        },
      },
    });
    await testApp.listaDePermitidos.adicionar("ana@exemplo.com");
    await cadastrar(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const desconhecido = await pedirNovaSenha(testApp, "bruno@exemplo.com");

    const response = await pedirNovaSenha(testApp, "ana@exemplo.com");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(desconhecido.json());
    await vi.waitFor(() => expect(logs()).toContain("SMTP fora do ar"));
  });
});

describe("POST /api/auth/reset-password", () => {
  const novaSenha = "nova-senha-de-teste-456";

  test("deve trocar a senha pelo link do e-mail: a nova passa a entrar, e a antiga não", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    await pedirNovaSenha(testApp, "ana@exemplo.com");

    const response = await criarNovaSenha(
      testApp,
      linkDeNovaSenha(testApp, "ana@exemplo.com"),
      novaSenha,
    );

    expect(response.statusCode).toBe(200);
    expect((await entrar(testApp, "ana@exemplo.com", novaSenha)).statusCode).toBe(200);
    expect((await entrar(testApp, "ana@exemplo.com", senhaDeTeste)).statusCode).toBe(401);
  });

  test("deve encerrar as sessões do Usuário em todos os aparelhos", async () => {
    await using testApp = await createTestApp();
    const celular = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });
    const desktop = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));
    await pedirNovaSenha(testApp, "ana@exemplo.com");

    await criarNovaSenha(testApp, linkDeNovaSenha(testApp, "ana@exemplo.com"), novaSenha);

    expect(await usuarioDaSessao(testApp, celular.cookies)).toBeNull();
    expect(await usuarioDaSessao(testApp, desktop)).toBeNull();
  });

  test("deve recusar o link usado de novo", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    await pedirNovaSenha(testApp, "ana@exemplo.com");
    const link = linkDeNovaSenha(testApp, "ana@exemplo.com");
    await criarNovaSenha(testApp, link, novaSenha);

    const response = await criarNovaSenha(testApp, link, "outra-senha-de-teste-789");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INVALID_TOKEN" });
    expect((await entrar(testApp, "ana@exemplo.com", novaSenha)).statusCode).toBe(200);
  });

  test("deve recusar o link depois de 1 hora, mantendo a senha antiga", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    await pedirNovaSenha(testApp, "ana@exemplo.com");
    avancarORelogioDoSistema({ minutos: 61 });

    const response = await criarNovaSenha(
      testApp,
      linkDeNovaSenha(testApp, "ana@exemplo.com"),
      novaSenha,
    );

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INVALID_TOKEN" });
    expect((await entrar(testApp, "ana@exemplo.com", senhaDeTeste)).statusCode).toBe(200);
  });
});

describe("POST /api/auth/change-password", () => {
  const novaSenha = "nova-senha-de-teste-456";

  test("deve trocar a senha informando a atual: a nova passa a entrar, e a antiga não", async () => {
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });

    const response = await trocarSenha(testApp, cookies, { atual: senhaDeTeste, nova: novaSenha });

    expect(response.statusCode).toBe(200);
    expect((await entrar(testApp, "ana@exemplo.com", novaSenha)).statusCode).toBe(200);
    expect((await entrar(testApp, "ana@exemplo.com", senhaDeTeste)).statusCode).toBe(401);
  });

  test("deve encerrar as sessões dos outros aparelhos e manter este conectado", async () => {
    await using testApp = await createTestApp();
    const celular = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });
    const desktop = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));

    const response = await trocarSenha(testApp, desktop, { atual: senhaDeTeste, nova: novaSenha });

    expect(response.statusCode).toBe(200);
    expect(await usuarioDaSessao(testApp, celular.cookies)).toBeNull();
    expect(await usuarioDaSessao(testApp, cookieDeSessao(response))).toMatchObject({
      email: "ana@exemplo.com",
    });
  });

  test("deve encerrar as sessões dos outros aparelhos mesmo quando o cliente pede para mantê-las", async () => {
    await using testApp = await createTestApp();
    const celular = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });
    const desktop = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));

    const response = await testApp.app.inject({
      method: "POST",
      url: "/api/auth/change-password",
      headers: { origin: testApp.baseUrl },
      cookies: desktop,
      payload: {
        currentPassword: senhaDeTeste,
        newPassword: novaSenha,
        revokeOtherSessions: false,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(await usuarioDaSessao(testApp, celular.cookies)).toBeNull();
  });

  test("deve barrar por 5 minutos quem erra a senha atual 5 vezes seguidas", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });
    const trocar = (atual: string) => trocarSenha(testApp, cookies, { atual, nova: novaSenha });

    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      expect((await trocar("senha-errada-123")).statusCode).toBe(400);
    }
    const barrada = await trocar(senhaDeTeste);
    avancarORelogioDoSistema({ minutos: 4 });
    const aindaBarrada = await trocar(senhaDeTeste);
    avancarORelogioDoSistema({ minutos: 1 });
    const liberada = await trocar(senhaDeTeste);

    expect(barrada.statusCode).toBe(429);
    expect(aindaBarrada.statusCode).toBe(429);
    expect(liberada.statusCode).toBe(200);
  });

  test("deve recusar a troca com a senha atual errada, mantendo a senha", async () => {
    await using testApp = await createTestApp();
    const { cookies } = await criarUsuarioConfirmado(testApp, {
      nome: "Ana Teste",
      email: "ana@exemplo.com",
    });

    const response = await trocarSenha(testApp, cookies, {
      atual: "senha-errada-123",
      nova: novaSenha,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INVALID_PASSWORD" });
    expect((await entrar(testApp, "ana@exemplo.com", senhaDeTeste)).statusCode).toBe(200);
  });

  test("deve recusar a troca sem sessão", async () => {
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });

    const response = await trocarSenha(testApp, {}, { atual: senhaDeTeste, nova: novaSenha });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHORIZED" });
    expect((await entrar(testApp, "ana@exemplo.com", senhaDeTeste)).statusCode).toBe(200);
  });
});

describe("GET /api/auth/get-session", () => {
  test("deve encerrar a sessão depois de 30 dias sem uso", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const cookies = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));

    avancarORelogioDoSistema({ dias: 30, minutos: 1 });

    expect(await usuarioDaSessao(testApp, cookies)).toBeNull();
  });

  test("deve contar os 30 dias a partir do último uso, e não da entrada", async () => {
    pararORelogioDoSistema();
    await using testApp = await createTestApp();
    await criarUsuarioConfirmado(testApp, { nome: "Ana Teste", email: "ana@exemplo.com" });
    const cookies = cookieDeSessao(await entrar(testApp, "ana@exemplo.com"));

    avancarORelogioDoSistema({ minutos: 60 });
    await usuarioDaSessao(testApp, cookies);
    // 30 dias e meia hora depois da entrada, mas só 29 dias e 23 horas e meia depois do uso.
    avancarORelogioDoSistema({ dias: 30, minutos: -30 });

    expect(await usuarioDaSessao(testApp, cookies)).toMatchObject({ email: "ana@exemplo.com" });
  });
});

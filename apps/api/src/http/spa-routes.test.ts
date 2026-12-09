import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Writable } from "node:stream";
import { pino } from "pino";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createTestApp } from "#/test/test-app.ts";

const indexHtml = '<!doctype html><div id="root"></div>';
let webDir: string;

beforeAll(async () => {
  webDir = await mkdtemp(join(tmpdir(), "gaveta-web-"));
  await mkdir(join(webDir, "assets"));
  await writeFile(join(webDir, "index.html"), indexHtml);
  await writeFile(join(webDir, "assets", "index-abc123.js"), "console.log('gaveta');");
});

afterAll(async () => {
  await rm(webDir, { recursive: true, force: true });
});

describe("SPA em /", () => {
  test("deve servir o index.html do web em /", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^text\/html/);
    expect(response.body).toBe(indexHtml);
  });

  test("deve servir os arquivos do web compilado", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({ method: "GET", url: "/assets/index-abc123.js" });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^application\/javascript/);
    expect(response.body).toBe("console.log('gaveta');");
  });

  test("deve servir a API em /api junto com o web", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({ method: "GET", url: "/api/saude" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ banco: "ok" });
  });

  test("deve servir o index.html nos endereços do SPA que não existem como arquivo", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({
      method: "GET",
      url: "/bens/123",
      headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toMatch(/^text\/html/);
    expect(response.body).toBe(indexHtml);
  });

  test("deve responder 404 em JSON a uma rota da API que não existe", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({
      method: "GET",
      url: "/api/nao-existe",
      headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
    });

    expect(response.statusCode).toBe(404);
    expect(response.headers["content-type"]).toMatch(/^application\/json/);
  });

  test("deve responder 404 a um arquivo do web que não existe", async () => {
    await using testApp = await createTestApp({ webDir });

    const response = await testApp.app.inject({
      method: "GET",
      url: "/assets/index-antigo.js",
      headers: { accept: "*/*" },
    });

    expect(response.statusCode).toBe(404);
  });

  test("deve recusar subir quando o diretório do web não tem o index.html", async () => {
    const emptyDir = await mkdtemp(join(tmpdir(), "gaveta-web-vazio-"));
    try {
      await expect(createTestApp({ webDir: emptyDir })).rejects.toThrow(/index\.html/);
    } finally {
      await rm(emptyDir, { recursive: true, force: true });
    }
  });

  test("deve deixar fora dos logs a query das telas, que leva o token dos links dos e-mails", async () => {
    const linhas: string[] = [];
    const destino = new Writable({
      write(chunk, _encoding, done) {
        linhas.push(String(chunk));
        done();
      },
    });
    await using testApp = await createTestApp({
      webDir,
      logger: pino({ level: "info" }, destino),
    });

    const response = await testApp.app.inject({
      method: "GET",
      url: "/convite?token=token-secreto-do-link",
      headers: { accept: "text/html" },
    });

    expect(response.statusCode).toBe(200);
    const logs = linhas.join("");
    expect(logs).toContain('"url":"/convite"');
    expect(logs).not.toContain("token-secreto-do-link");
  });
});

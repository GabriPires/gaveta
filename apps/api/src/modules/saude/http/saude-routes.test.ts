import { describe, expect, test } from "vitest";
import { createDb } from "#/db/db.ts";
import { createTestApp } from "#/test/test-app.ts";

describe("GET /api/saude", () => {
  test("deve responder que o banco está ok quando ele está acessível", async () => {
    await using t = await createTestApp();

    const resposta = await t.app.inject({ method: "GET", url: "/api/saude" });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({ banco: "ok" });
  });

  test("deve responder 503 quando o banco está inacessível", async () => {
    await using t = await createTestApp({
      db: createDb("postgres://gaveta:gaveta@127.0.0.1:1/gaveta"),
    });

    const resposta = await t.app.inject({ method: "GET", url: "/api/saude" });

    expect(resposta.statusCode).toBe(503);
    expect(resposta.json()).toEqual({ banco: "indisponivel" });
  });
});

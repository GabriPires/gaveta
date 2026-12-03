import { describe, expect, test } from "vitest";
import { createDb } from "#/db/db.ts";
import { createTestApp } from "#/test/test-app.ts";

describe("GET /api/saude", () => {
  test("deve responder que o banco está ok quando ele está acessível", async () => {
    await using testApp = await createTestApp();

    const response = await testApp.app.inject({ method: "GET", url: "/api/saude" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ banco: "ok" });
  });

  test("deve responder 503 quando o banco está inacessível", async () => {
    await using testApp = await createTestApp({
      db: createDb("postgres://gaveta:gaveta@127.0.0.1:1/gaveta"),
    });

    const response = await testApp.app.inject({ method: "GET", url: "/api/saude" });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ banco: "indisponivel" });
  });
});

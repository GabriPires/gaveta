import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { describe, expect, test } from "vitest";
import { envSchema, loadEnv } from "#/env.ts";

const envExample = parseEnv(
  readFileSync(new URL("../../../.env.example", import.meta.url), "utf8"),
);

describe("loadEnv", () => {
  test("deve recusar o ambiente e dizer qual variável falta", () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
  });

  test("deve recusar um valor inválido e dizer de qual variável", () => {
    expect(() => loadEnv({ ...envExample, PORT: "porta" })).toThrow(/PORT/);
  });

  test("deve aceitar os valores do .env.example", () => {
    expect(loadEnv(envExample).DATABASE_URL).toBe(envExample.DATABASE_URL);
  });

  test("deve tratar o WEB_DIR em branco como ausente", () => {
    expect(loadEnv({ ...envExample, WEB_DIR: "" }).WEB_DIR).toBeUndefined();
  });

  test("deve recusar um endereço base que não é http nem https", () => {
    expect(() => loadEnv({ ...envExample, BASE_URL: "ftp://192.168.0.10" })).toThrow(/BASE_URL/);
  });

  test("deve recusar um segredo do Better Auth com menos de 32 caracteres", () => {
    expect(() => loadEnv({ ...envExample, BETTER_AUTH_SECRET: "curto" })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });

  test("deve recusar um SMTP_URL que não é smtp nem smtps", () => {
    expect(() => loadEnv({ ...envExample, SMTP_URL: "http://localhost:51025" })).toThrow(
      /SMTP_URL/,
    );
  });

  test("deve ter no .env.example todas as variáveis que valida", () => {
    expect(Object.keys(envExample).sort()).toEqual(Object.keys(envSchema.shape).sort());
  });
});

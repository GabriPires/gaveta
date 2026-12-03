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

  test("deve ter no .env.example todas as variáveis que valida", () => {
    expect(Object.keys(envExample).sort()).toEqual(Object.keys(envSchema.shape).sort());
  });
});

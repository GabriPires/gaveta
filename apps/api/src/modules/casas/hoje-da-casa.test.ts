import { describe, expect, test } from "vitest";
import { hojeDaCasa } from "#/modules/casas/hoje-da-casa.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

describe("hojeDaCasa", () => {
  test("deve dar o dia do Relógio no fuso de cada Casa", () => {
    // 23h30 de 9 de março em São Paulo; já 0h30 de 10 de março em Noronha.
    const relogio = createRelogioFixo("2026-03-10T02:30:00Z");

    expect(hojeDaCasa(relogio, { fuso: "America/Sao_Paulo" }).toString()).toBe("2026-03-09");
    expect(hojeDaCasa(relogio, { fuso: "America/Noronha" }).toString()).toBe("2026-03-10");
  });

  test("deve virar o dia quando o Relógio passa da meia-noite da Casa", () => {
    const relogio = createRelogioFixo("2026-03-10T02:59:59Z");
    const casa = { fuso: "America/Sao_Paulo" };
    const antes = hojeDaCasa(relogio, casa).toString();

    relogio.avancar({ seconds: 1 });

    expect([antes, hojeDaCasa(relogio, casa).toString()]).toEqual(["2026-03-09", "2026-03-10"]);
  });
});

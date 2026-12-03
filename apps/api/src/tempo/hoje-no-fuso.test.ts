import { describe, expect, test } from "vitest";
import { hojeNoFuso } from "#/tempo/hoje-no-fuso.ts";

describe("hojeNoFuso", () => {
  test("deve dar o dia de cada fuso para o mesmo instante", () => {
    const instante = Temporal.Instant.from("2026-03-10T02:30:00Z");

    expect(hojeNoFuso(instante, "America/Noronha").toString()).toBe("2026-03-10");
    expect(hojeNoFuso(instante, "America/Sao_Paulo").toString()).toBe("2026-03-09");
    expect(hojeNoFuso(instante, "America/Manaus").toString()).toBe("2026-03-09");
    expect(hojeNoFuso(instante, "UTC").toString()).toBe("2026-03-10");
  });

  test("deve virar o dia à meia-noite do fuso, e não à meia-noite de UTC", () => {
    expect(
      hojeNoFuso(Temporal.Instant.from("2026-12-31T02:59:59Z"), "America/Sao_Paulo").toString(),
    ).toBe("2026-12-30");
    expect(
      hojeNoFuso(Temporal.Instant.from("2026-12-31T03:00:00Z"), "America/Sao_Paulo").toString(),
    ).toBe("2026-12-31");
  });
});

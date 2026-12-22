import { describe, expect, test } from "vitest";
import { makeConvidar } from "#/modules/casas/use-cases/convidar.ts";
import { makeVerConvite } from "#/modules/casas/use-cases/ver-convite.ts";
import { linkDoConvite, tokenDoLink } from "#/test/convites.ts";
import { montarConvitesEmMemoria } from "#/test/convites-em-memoria.ts";

describe("verConvite", () => {
  test("deve mostrar a quem tem o link a Casa, quem convidou e a situação do Convite", async () => {
    const montagem = await montarConvitesEmMemoria();
    await makeConvidar(montagem.deps)({ ...montagem.quem, email: "bruno@exemplo.com" });
    const token = tokenDoLink(linkDoConvite(montagem, "bruno@exemplo.com"));
    const verConvite = makeVerConvite(montagem);

    expect(await verConvite(token)).toMatchObject({
      email: "bruno@exemplo.com",
      nomeDaCasa: "Casa da Praia",
      convidadoPor: { nome: "Ana Teste" },
      situacao: "pendente",
    });
    montagem.relogio.avancar({ hours: 7 * 24 });
    expect(await verConvite(token)).toMatchObject({ situacao: "expirado" });
  });

  test("deve devolver null ao token que não é de nenhum Convite", async () => {
    const montagem = await montarConvitesEmMemoria();

    expect(await makeVerConvite(montagem)("token-inventado")).toBeNull();
  });
});

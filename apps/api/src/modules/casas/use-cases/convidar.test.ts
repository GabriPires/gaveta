import { describe, expect, test } from "vitest";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import { makeConvidar } from "#/modules/casas/use-cases/convidar.ts";
import { linkDoConvite, tokenDoLink } from "#/test/convites.ts";
import { montarConvitesEmMemoria } from "#/test/convites-em-memoria.ts";

describe("convidar", () => {
  test("deve mandar ao e-mail convidado o link, que vale 7 dias, e guardar só o hash do token", async () => {
    const { banco, envioDeEmail, quem, deps } = await montarConvitesEmMemoria();
    const convidar = makeConvidar(deps);

    const convite = await convidar({ ...quem, email: " Bruno@Exemplo.com " });

    expect(convite).toMatchObject({
      email: "bruno@exemplo.com",
      convidadoPor: { id: "usuario-ana", nome: "Ana Teste" },
      enviadoEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
      expiraEm: Temporal.Instant.from("2026-03-17T12:00:00Z"),
    });
    const link = linkDoConvite({ envioDeEmail }, "bruno@exemplo.com");
    expect(`${link.origin}${link.pathname}`).toBe("https://gaveta.exemplo.com/convite");
    expect(envioDeEmail.enviados[0]?.texto).toContain("Ana Teste convidou você");
    const token = tokenDoLink(link);
    expect(banco.convites.map((guardado) => guardado.tokenHash)).toEqual([hashDoToken(token)]);
    expect(JSON.stringify(banco.convites)).not.toContain(token);
  });

  test("deve recusar, sem mandar e-mail, quem já tem um Convite aberto na Casa", async () => {
    const { envioDeEmail, quem, deps } = await montarConvitesEmMemoria();
    const convidar = makeConvidar(deps);
    await convidar({ ...quem, email: "bruno@exemplo.com" });

    expect(await convidar({ ...quem, email: "bruno@exemplo.com" })).toBe("convite-aberto");
    expect(envioDeEmail.enviados).toHaveLength(1);
  });

  test("deve recusar, sem mandar e-mail, o e-mail de quem já é Membro da Casa", async () => {
    const { envioDeEmail, quem, deps } = await montarConvitesEmMemoria();

    expect(await makeConvidar(deps)({ ...quem, email: "ana@exemplo.com" })).toBe("ja-e-membro");
    expect(envioDeEmail.enviados).toEqual([]);
  });
});

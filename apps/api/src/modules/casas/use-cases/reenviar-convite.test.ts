import { describe, expect, test } from "vitest";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import { makeConvidar } from "#/modules/casas/use-cases/convidar.ts";
import { makeReenviarConvite } from "#/modules/casas/use-cases/reenviar-convite.ts";
import { linkDoConvite, tokenDoLink } from "#/test/convites.ts";
import { montarConvitesEmMemoria } from "#/test/convites-em-memoria.ts";

/** A Ana convida o Bruno. Devolve o Convite e o token do primeiro link. */
async function convidarOBruno(montagem: Awaited<ReturnType<typeof montarConvitesEmMemoria>>) {
  const convite = await makeConvidar(montagem.deps)({
    ...montagem.quem,
    email: "bruno@exemplo.com",
  });
  if (typeof convite === "string") throw new Error(convite);
  return { convite, token: tokenDoLink(linkDoConvite(montagem, "bruno@exemplo.com")) };
}

describe("reenviarConvite", () => {
  test("deve mandar um link novo, que vale 7 dias a partir do reenvio, e o anterior deixa de valer", async () => {
    const montagem = await montarConvitesEmMemoria();
    const { convite, token: anterior } = await convidarOBruno(montagem);
    montagem.relogio.avancar({ hours: 8 * 24 });

    const reenviado = await makeReenviarConvite(montagem.deps)({
      ...montagem.quem,
      conviteId: convite.id,
    });

    expect(reenviado).toMatchObject({
      id: convite.id,
      enviadoEm: Temporal.Instant.from("2026-03-18T12:00:00Z"),
      expiraEm: Temporal.Instant.from("2026-03-25T12:00:00Z"),
    });
    const novo = tokenDoLink(linkDoConvite(montagem, "bruno@exemplo.com"));
    expect(novo).not.toBe(anterior);
    expect(await montagem.convites.porToken(hashDoToken(anterior))).toBeNull();
    expect(await montagem.convites.porToken(hashDoToken(novo))).toMatchObject({ id: convite.id });
  });

  test("deve fazer de quem reenvia quem convidou, com o nome dele no e-mail", async () => {
    const montagem = await montarConvitesEmMemoria();
    const { convite } = await convidarOBruno(montagem);
    montagem.banco.usuarios.set("usuario-carla", {
      nome: "Carla Teste",
      email: "carla@exemplo.com",
    });
    montagem.banco.membros.push({
      casaId: montagem.casa.id,
      usuarioId: "usuario-carla",
      papel: "administrador",
    });

    const reenviado = await makeReenviarConvite(montagem.deps)({
      casa: montagem.quem.casa,
      administrador: { id: "usuario-carla", nome: "Carla Teste" },
      conviteId: convite.id,
    });

    expect(reenviado?.convidadoPor).toEqual({ id: "usuario-carla", nome: "Carla Teste" });
    expect(montagem.envioDeEmail.enviados.at(-1)?.texto).toContain("Carla Teste convidou você");
  });

  test("deve devolver null, sem mandar e-mail, ao id que não é de um Convite aberto da Casa", async () => {
    const montagem = await montarConvitesEmMemoria();
    const { convite } = await convidarOBruno(montagem);
    await montagem.convites
      .forCasa(montagem.casa.id)
      .cancelar(convite.id, montagem.relogio.agora());

    const reenviado = await makeReenviarConvite(montagem.deps)({
      ...montagem.quem,
      conviteId: convite.id,
    });

    expect(reenviado).toBeNull();
    expect(montagem.envioDeEmail.enviados).toHaveLength(1);
  });
});

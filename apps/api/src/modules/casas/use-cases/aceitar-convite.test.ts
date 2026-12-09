import { describe, expect, test } from "vitest";
import { membroDe } from "#/modules/casas/repository/banco-em-memoria.ts";
import type { ConvitesRepository } from "#/modules/casas/repository/convites-repository.ts";
import { makeAceitarConvite } from "#/modules/casas/use-cases/aceitar-convite.ts";
import { makeConvidar } from "#/modules/casas/use-cases/convidar.ts";
import { linkDoConvite, tokenDoLink } from "#/test/convites.ts";
import { montarConvitesEmMemoria } from "#/test/convites-em-memoria.ts";

const bruno = { id: "usuario-bruno", email: "bruno@exemplo.com" };

/** A Ana convida o Bruno para a Casa da Praia. */
async function montar() {
  const montagem = await montarConvitesEmMemoria();
  const convite = await makeConvidar(montagem.deps)({ ...montagem.quem, email: bruno.email });
  if (typeof convite === "string") throw new Error(convite);
  const token = tokenDoLink(linkDoConvite(montagem, bruno.email));
  const aceitarConvite = makeAceitarConvite(montagem);
  const papelDoBruno = () => membroDe(montagem.banco, montagem.casa.id, bruno.id)?.papel;
  return { ...montagem, convite, token, aceitarConvite, papelDoBruno };
}

describe("aceitarConvite", () => {
  test("deve fazer Membro da Casa quem entrou com o e-mail convidado, escrito de qualquer jeito", async () => {
    const { casa, token, aceitarConvite, papelDoBruno } = await montar();

    const aceite = await aceitarConvite({
      token,
      usuario: { ...bruno, email: "Bruno@Exemplo.com" },
    });

    expect(aceite).toEqual({ casaId: casa.id });
    expect(papelDoBruno()).toBe("membro");
  });

  test("deve recusar quem entrou com outro e-mail, sem fazer dele Membro", async () => {
    const { token, aceitarConvite, banco, casa } = await montar();

    const aceite = await aceitarConvite({
      token,
      usuario: { id: "usuario-carla", email: "carla@exemplo.com" },
    });

    expect(aceite).toBe("de-outro-email");
    expect(membroDe(banco, casa.id, "usuario-carla")).toBeUndefined();
  });

  test.each([
    ["expirado", (m: Awaited<ReturnType<typeof montar>>) => m.relogio.avancar({ hours: 7 * 24 })],
    [
      "cancelado",
      (m: Awaited<ReturnType<typeof montar>>) =>
        m.convites.forCasa(m.casa.id).cancelar(m.convite.id, m.relogio.agora()),
    ],
    [
      "aceito",
      (m: Awaited<ReturnType<typeof montar>>) =>
        m.aceitarConvite({ token: m.token, usuario: bruno }),
    ],
  ] as const)("deve recusar o Convite %s", async (situacao, preparar) => {
    const montagem = await montar();
    await preparar(montagem);

    expect(await montagem.aceitarConvite({ token: montagem.token, usuario: bruno })).toBe(situacao);
  });

  test("deve responder que não encontrou o token que não é de nenhum Convite", async () => {
    const { aceitarConvite, papelDoBruno } = await montar();

    expect(await aceitarConvite({ token: "token-inventado", usuario: bruno })).toBe(
      "nao-encontrado",
    );
    expect(papelDoBruno()).toBeUndefined();
  });

  test("deve dizer que o Convite foi cancelado quando o cancelamento chega entre a leitura e o aceite", async () => {
    const montagem = await montar();
    const { convites, convite, relogio } = montagem;
    const cancelaNoMeio: ConvitesRepository = {
      ...convites,
      forCasa: (casaId) => {
        const daCasa = convites.forCasa(casaId);
        return {
          ...daCasa,
          aceitar: async (...pedido) => {
            await daCasa.cancelar(convite.id, relogio.agora());
            return daCasa.aceitar(...pedido);
          },
        };
      },
    };
    const aceitarConvite = makeAceitarConvite({ convites: cancelaNoMeio, relogio });

    expect(await aceitarConvite({ token: montagem.token, usuario: bruno })).toBe("cancelado");
    expect(montagem.papelDoBruno()).toBeUndefined();
  });
});

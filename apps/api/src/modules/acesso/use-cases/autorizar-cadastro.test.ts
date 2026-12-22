import { describe, expect, test } from "vitest";
import { createListaDePermitidosEmMemoria } from "#/modules/acesso/repository/lista-de-permitidos-em-memoria.ts";
import { makeAutorizarCadastro } from "#/modules/acesso/use-cases/autorizar-cadastro.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { createConvitesEmMemoria } from "#/modules/casas/repository/convites-em-memoria.ts";
import { prazoDoConvite } from "#/modules/casas/situacao-do-convite.ts";
import { hashDoToken } from "#/modules/casas/token-do-convite.ts";
import { createRelogioFixo } from "#/tempo/relogio-fixo.ts";

const enviadoEm = Temporal.Instant.from("2026-03-10T12:00:00Z");

/** A regra de entrada com uma Casa da Ana, que convida quem o teste pedir. */
async function montar() {
  const banco = createBancoEmMemoria();
  const listaDePermitidos = createListaDePermitidosEmMemoria();
  const convites = createConvitesEmMemoria(banco);
  const relogio = createRelogioFixo(enviadoEm);
  const casa = await createCasasEmMemoria(banco).criar({
    nome: "Casa da Praia",
    fuso: "America/Sao_Paulo",
    administradorId: "usuario-ana",
    criadaEm: enviadoEm,
  });
  const convidar = async (email: string, token: string) => {
    const convite = await convites.forCasa(casa.id).criar(email, {
      tokenHash: hashDoToken(token),
      convidadoPor: { id: "usuario-ana", nome: "Ana Teste" },
      enviadoEm,
      expiraEm: prazoDoConvite(enviadoEm),
    });
    if (typeof convite === "string") throw new Error(convite);
    return convite;
  };
  return {
    autorizarCadastro: makeAutorizarCadastro({ listaDePermitidos, convites, relogio }),
    listaDePermitidos,
    convites: convites.forCasa(casa.id),
    relogio,
    convidar,
  };
}

const autorizado = { autorizado: true, emailConfirmado: false };
const recusado = { autorizado: false, emailConfirmado: false };
const confirmado = { autorizado: true, emailConfirmado: true };

describe("autorizarCadastro", () => {
  test("deve autorizar o e-mail da Lista de permitidos, escrito de qualquer jeito", async () => {
    const { autorizarCadastro, listaDePermitidos } = await montar();
    await listaDePermitidos.adicionar("ana@exemplo.com");

    expect(await autorizarCadastro({ email: " ANA@exemplo.com " })).toEqual(autorizado);
  });

  test("deve recusar o e-mail fora da Lista de permitidos e sem Convite", async () => {
    const { autorizarCadastro, listaDePermitidos } = await montar();
    await listaDePermitidos.adicionar("ana@exemplo.com");

    expect(await autorizarCadastro({ email: "bruno@exemplo.com" })).toEqual(recusado);
  });

  test("deve autorizar, sem confirmar, o e-mail com Convite pendente fora da Lista de permitidos", async () => {
    const { autorizarCadastro, convidar } = await montar();
    await convidar("bruno@exemplo.com", "token-do-bruno");

    expect(await autorizarCadastro({ email: "Bruno@Exemplo.com" })).toEqual(autorizado);
  });

  test("deve recusar o e-mail cujo Convite expirou ou foi cancelado", async () => {
    const { autorizarCadastro, convidar, convites, relogio } = await montar();
    await convidar("bruno@exemplo.com", "token-do-bruno");
    const daCarla = await convidar("carla@exemplo.com", "token-da-carla");
    await convites.cancelar(daCarla.id, enviadoEm);

    expect(await autorizarCadastro({ email: "carla@exemplo.com" })).toEqual(recusado);
    relogio.avancar({ hours: 7 * 24 });
    expect(await autorizarCadastro({ email: "bruno@exemplo.com" })).toEqual(recusado);
  });

  test("deve confirmar o e-mail de quem se cadastra com o token do próprio Convite", async () => {
    const { autorizarCadastro, convidar } = await montar();
    await convidar("bruno@exemplo.com", "token-do-bruno");

    expect(
      await autorizarCadastro({ email: "bruno@exemplo.com", tokenDoConvite: "token-do-bruno" }),
    ).toEqual(confirmado);
  });

  test("deve deixar sem confirmar o e-mail com o token do Convite de outro e-mail", async () => {
    const { autorizarCadastro, convidar, listaDePermitidos } = await montar();
    await convidar("bruno@exemplo.com", "token-do-bruno");
    await listaDePermitidos.adicionar("carla@exemplo.com");

    expect(
      await autorizarCadastro({ email: "carla@exemplo.com", tokenDoConvite: "token-do-bruno" }),
    ).toEqual(autorizado);
    expect(
      await autorizarCadastro({ email: "davi@exemplo.com", tokenDoConvite: "token-do-bruno" }),
    ).toEqual(recusado);
  });

  test("deve recusar quem se cadastra com o token de um Convite expirado", async () => {
    const { autorizarCadastro, convidar, relogio } = await montar();
    await convidar("bruno@exemplo.com", "token-do-bruno");
    relogio.avancar({ hours: 7 * 24 });

    expect(
      await autorizarCadastro({ email: "bruno@exemplo.com", tokenDoConvite: "token-do-bruno" }),
    ).toEqual(recusado);
  });
});

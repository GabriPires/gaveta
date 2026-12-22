import { describe, expect, test } from "vitest";
import {
  type BancoEmMemoria,
  createBancoEmMemoria,
} from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { makePreverSaidaDasCasas } from "#/modules/casas/use-cases/prever-saida-das-casas.ts";
import { makeSairDasCasas } from "#/modules/casas/use-cases/sair-das-casas.ts";

const ana = "usuario-ana";
const bruno = "usuario-bruno";

/** Cria uma Casa administrada pelo primeiro Usuário, com os outros como Membros. */
async function criarCasa(banco: BancoEmMemoria, nome: string, [quemCria, ...outros]: string[]) {
  const casa = await createCasasEmMemoria(banco).criar({
    nome,
    fuso: "America/Sao_Paulo",
    administradorId: quemCria ?? ana,
    criadaEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
  });
  for (const usuarioId of outros) {
    banco.membros.push({ casaId: casa.id, usuarioId, papel: "membro" });
  }
  return casa.id;
}

/** Os nomes das Casas que existem, com os Membros de cada uma. */
function participacoes(banco: BancoEmMemoria) {
  return Object.fromEntries(
    [...banco.casas.values()].map((casa) => [
      casa.nome,
      banco.membros.filter((m) => m.casaId === casa.id).map((m) => m.usuarioId),
    ]),
  );
}

describe("preverSaidaDasCasas", () => {
  test("deve dizer o que a saída faria com cada Casa do Usuário, pelo nome", async () => {
    const banco = createBancoEmMemoria();
    const sitio = await criarCasa(banco, "Sítio", [ana]);
    const praia = await criarCasa(banco, "Casa da Praia", [ana, bruno]);
    const apartamento = await criarCasa(banco, "Apartamento", [bruno, ana]);
    await criarCasa(banco, "Escritório", [bruno]);

    const saidas = await makePreverSaidaDasCasas({ casas: createCasasEmMemoria(banco) })(ana);

    expect(saidas).toEqual([
      { id: apartamento, nome: "Apartamento", situacao: "livre" },
      { id: praia, nome: "Casa da Praia", situacao: "ultimo-administrador" },
      { id: sitio, nome: "Sítio", situacao: "sozinho" },
    ]);
  });
});

describe("sairDasCasas", () => {
  test("deve sair das Casas com outros Membros e excluir as confirmadas em que está sozinho", async () => {
    const banco = createBancoEmMemoria();
    const sitio = await criarCasa(banco, "Sítio", [ana]);
    await criarCasa(banco, "Apartamento", [bruno, ana]);
    const sairDasCasas = makeSairDasCasas({ casas: createCasasEmMemoria(banco) });

    expect(await sairDasCasas({ usuarioId: ana, casasConfirmadas: [sitio] })).toBe("saiu");

    expect(participacoes(banco)).toEqual({ Apartamento: [bruno] });
  });

  test("deve recusar, sem mudar nada, enquanto uma Casa a excluir não for confirmada", async () => {
    const banco = createBancoEmMemoria();
    const sitio = await criarCasa(banco, "Sítio", [ana]);
    await criarCasa(banco, "Garagem", [ana]);
    await criarCasa(banco, "Apartamento", [bruno, ana]);
    const sairDasCasas = makeSairDasCasas({ casas: createCasasEmMemoria(banco) });

    expect(await sairDasCasas({ usuarioId: ana, casasConfirmadas: [sitio] })).toBe(
      "casas-por-confirmar",
    );

    expect(participacoes(banco)).toEqual({
      Sítio: [ana],
      Garagem: [ana],
      Apartamento: [bruno, ana],
    });
  });

  test("deve recusar, sem mudar nada, o último Administrador de uma Casa com outros Membros", async () => {
    const banco = createBancoEmMemoria();
    const sitio = await criarCasa(banco, "Sítio", [ana]);
    await criarCasa(banco, "Casa da Praia", [ana, bruno]);
    const sairDasCasas = makeSairDasCasas({ casas: createCasasEmMemoria(banco) });

    expect(await sairDasCasas({ usuarioId: ana, casasConfirmadas: [sitio] })).toBe(
      "ultimo-administrador",
    );

    expect(participacoes(banco)).toEqual({ Sítio: [ana], "Casa da Praia": [ana, bruno] });
  });
});

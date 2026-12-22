import { randomUUID } from "node:crypto";
import type { DadosDoBem } from "@gaveta/shared";
import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import type { Assinatura } from "#/autoria/autoria.ts";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { testarBensRepository } from "#/modules/bens/repository/bens-contract.ts";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { casa } from "#/modules/casas/repository/schema.ts";
import { createTestDatabase, esperarTrava } from "#/test/test-database.ts";

testarBensRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createBensDrizzle(db),
    casas: createCasasDrizzle(db),
    comodos: createComodosDrizzle(db),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      await db.insert(user).values({ id, name: nome, email });
      return id;
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

describe("Bens, com a Casa sendo excluída no meio", () => {
  /** Um pedido sobre os Bens que espera, enquanto a Casa é excluída com tudo o que há nela. */
  async function pedirEnquantoExclui(
    pedir: (daCasa: {
      bens: ReturnType<ReturnType<typeof createBensDrizzle>["forCasa"]>;
      bemId: string;
      dados: DadosDoBem;
      assinatura: Assinatura;
    }) => Promise<unknown>,
  ) {
    const db = await createTestDatabase();
    try {
      const id = randomUUID();
      await db.insert(user).values({ id, name: "Ana Teste", email: "ana@exemplo.com" });
      const em = Temporal.Instant.from("2026-03-10T12:00:00Z");
      const assinatura = { por: { id, nome: "Ana Teste" }, em };
      const { id: casaId } = await createCasasDrizzle(db).criar({
        nome: "Casa da Praia",
        fuso: "America/Sao_Paulo",
        administradorId: id,
        criadaEm: em,
      });
      const comodo = await createComodosDrizzle(db).forCasa(casaId).criar("Cozinha", assinatura);
      if (typeof comodo === "string") throw new Error(comodo);
      const dados = {
        nome: "Fogão",
        marca: null,
        modelo: null,
        numeroDeSerie: null,
        comodoId: comodo.id,
        valor: null,
      };
      const bens = createBensDrizzle(db).forCasa(casaId);
      const cadastrado = await bens.cadastrar(dados, assinatura);
      if (typeof cadastrado === "string") throw new Error(cadastrado);

      const exclusao = await db.transaction(async (tx) => {
        await tx.select({ id: casa.id }).from(casa).where(eq(casa.id, casaId)).for("update");
        const pedido = pedir({ bens, bemId: cadastrado.id, dados, assinatura });
        // Uma recusa antes do fim da transação não pode virar uma rejeição sem dono.
        pedido.catch(() => {});
        await esperarTrava(db);
        await tx.delete(casa).where(eq(casa.id, casaId));
        return { pedido };
      });
      return await exclusao.pedido;
    } finally {
      await closeDb(db);
    }
  }

  test("deve recusar o cadastro de um Bem, sem travar a exclusão", async () => {
    const fim = await pedirEnquantoExclui(({ bens, dados, assinatura }) =>
      bens.cadastrar(dados, assinatura),
    );

    expect(fim).toBe("comodo-nao-encontrado");
  });

  test("deve recusar a edição de um Bem, sem travar a exclusão", async () => {
    const fim = await pedirEnquantoExclui(({ bens, bemId, dados, assinatura }) =>
      bens.editar(bemId, { ...dados, nome: "Fogão 5 bocas" }, assinatura),
    );

    expect(fim).toBeNull();
  });
});

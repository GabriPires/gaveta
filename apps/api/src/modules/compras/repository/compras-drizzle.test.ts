import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { valoresDaCriacao } from "#/db/colunas-de-autoria.ts";
import { closeDb, type Db } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { bem as tabelaDosBens } from "#/modules/bens/repository/schema.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import {
  bem,
  compraCom,
  gravado,
  idDoBem,
  testarComprasRepository,
} from "#/modules/compras/repository/compras-contract.ts";
import { createComprasDrizzle } from "#/modules/compras/repository/compras-drizzle.ts";
import { compra as tabelaDasCompras } from "#/modules/compras/repository/schema.ts";
import { createTestDatabase, esperarTrava } from "#/test/test-database.ts";

async function criarUsuario(db: Db, nome: string, email: string) {
  const id = randomUUID();
  await db.insert(user).values({ id, name: nome, email });
  return id;
}

testarComprasRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createComprasDrizzle(db),
    bens: createBensDrizzle(db),
    casas: createCasasDrizzle(db),
    comodos: createComodosDrizzle(db),
    criarUsuario: (nome, email) => criarUsuario(db, nome, email),
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

/** Uma Casa da Ana com uma Compra de uma geladeira e um fogão. */
async function criarCompra(db: Db) {
  const id = await criarUsuario(db, "Ana Teste", "ana@exemplo.com");
  const em = Temporal.Instant.from("2026-03-10T12:00:00Z");
  const casa = await createCasasDrizzle(db).criar({
    nome: "Casa da Praia",
    fuso: "America/Sao_Paulo",
    administradorId: id,
    criadaEm: em,
  });
  const assinatura = { por: { id, nome: "Ana Teste" }, em };
  const compras = createComprasDrizzle(db).forCasa(casa.id);
  const bens = createBensDrizzle(db).forCasa(casa.id);
  const compra = gravado(
    await compras.cadastrar(compraCom(bem("Geladeira"), bem("Fogão")), assinatura),
  );
  return { casaId: casa.id, compras, bens, compra, assinatura };
}

test("deve recusar a Compra com um Cômodo que não existe, sem deixar no banco uma Compra sem Bens", async () => {
  const db = await createTestDatabase();
  try {
    const { compras, compra, assinatura } = await criarCompra(db);

    const recusa = await compras.cadastrar(
      compraCom(bem("Rede", { comodoId: "00000000-0000-4000-8000-000000000000" })),
      assinatura,
    );

    expect(recusa).toBe("comodo-nao-encontrado");
    expect(await db.select({ id: tabelaDasCompras.id }).from(tabelaDasCompras)).toEqual([
      { id: compra.id },
    ]);
  } finally {
    await closeDb(db);
  }
});

describe("Compras, com outro pedido no meio", () => {
  test("deve recusar o Bem que ficou o último da Compra enquanto o outro era excluído", async () => {
    const db = await createTestDatabase();
    try {
      const { compras, bens, compra } = await criarCompra(db);

      const exclusao = await db.transaction(async (tx) => {
        await tx
          .select()
          .from(tabelaDasCompras)
          .where(eq(tabelaDasCompras.id, compra.id))
          .for("update");
        await tx.delete(tabelaDosBens).where(eq(tabelaDosBens.id, idDoBem(compra, "Fogão")));
        const pedido = bens.excluir(idDoBem(compra, "Geladeira"));
        await esperarTrava(db);
        return { pedido };
      });

      expect(await exclusao.pedido).toBe("ultimo-da-compra");
      expect(gravado(await compras.porId(compra.id)).bens).toMatchObject([{ nome: "Geladeira" }]);
    } finally {
      await closeDb(db);
    }
  });

  test("deve recusar a edição do Bem que outro Membro excluía, sem mudar a Compra", async () => {
    const db = await createTestDatabase();
    try {
      const { compras, compra, assinatura } = await criarCompra(db);
      const fogao = idDoBem(compra, "Fogão");

      const exclusao = await db.transaction(async (tx) => {
        await tx
          .select()
          .from(tabelaDasCompras)
          .where(eq(tabelaDasCompras.id, compra.id))
          .for("update");
        await tx.delete(tabelaDosBens).where(eq(tabelaDosBens.id, fogao));
        const pedido = compras.editar(
          compra.id,
          {
            ...compraCom(),
            loja: "Outra Loja",
            bens: [{ ...bem("Fogão 5 bocas"), id: fogao }],
            bensExcluidos: [idDoBem(compra, "Geladeira")],
          },
          assinatura,
        );
        await esperarTrava(db);
        return { pedido };
      });

      expect(await exclusao.pedido).toBe("bem-nao-encontrado");
      expect(await compras.porId(compra.id)).toMatchObject({
        loja: "Loja Exemplo",
        bens: [{ nome: "Geladeira" }],
      });
    } finally {
      await closeDb(db);
    }
  });

  test("deve recusar a edição que exclui o Bem que ficou o último, sem mudar a Compra", async () => {
    const db = await createTestDatabase();
    try {
      const { compras, compra, assinatura } = await criarCompra(db);

      const exclusao = await db.transaction(async (tx) => {
        await tx
          .select()
          .from(tabelaDasCompras)
          .where(eq(tabelaDasCompras.id, compra.id))
          .for("update");
        await tx.delete(tabelaDosBens).where(eq(tabelaDosBens.id, idDoBem(compra, "Fogão")));
        const pedido = compras.editar(
          compra.id,
          {
            ...compraCom(),
            loja: "Outra Loja",
            bensExcluidos: [idDoBem(compra, "Geladeira")],
          },
          assinatura,
        );
        await esperarTrava(db);
        return { pedido };
      });

      expect(await exclusao.pedido).toBe("compra-sem-bem");
      expect(await compras.porId(compra.id)).toMatchObject({
        loja: "Loja Exemplo",
        bens: [{ nome: "Geladeira" }],
      });
    } finally {
      await closeDb(db);
    }
  });

  test("deve recusar excluir a Compra quando outro Membro acrescentava um Bem, sem excluir nada", async () => {
    const db = await createTestDatabase();
    try {
      const { casaId, compras, compra, assinatura } = await criarCompra(db);

      const acrescimo = await db.transaction(async (tx) => {
        await tx
          .select()
          .from(tabelaDasCompras)
          .where(eq(tabelaDasCompras.id, compra.id))
          .for("update");
        await tx.insert(tabelaDosBens).values({
          casaId,
          compraId: compra.id,
          nome: "Coifa",
          ...valoresDaCriacao(assinatura),
        });
        const pedido = compras.excluir(
          compra.id,
          compra.bens.map((b) => b.id),
        );
        await esperarTrava(db);
        return { pedido };
      });

      expect(await acrescimo.pedido).toBe("bens-por-confirmar");
      expect(gravado(await compras.porId(compra.id)).bens).toHaveLength(3);
    } finally {
      await closeDb(db);
    }
  });
});

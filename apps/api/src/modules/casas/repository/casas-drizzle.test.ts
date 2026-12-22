import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import { closeDb, type Db } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { testarCasasRepository } from "#/modules/casas/repository/casas-contract.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { casa, membro } from "#/modules/casas/repository/schema.ts";
import { createTestDatabase, esperarTrava } from "#/test/test-database.ts";

async function criarUsuario(db: Db, nome: string, email?: string) {
  const id = randomUUID();
  await db.insert(user).values({ id, name: nome, email: email ?? `${id}@exemplo.com` });
  return id;
}

testarCasasRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createCasasDrizzle(db),
    criarUsuario: (nome, email) => criarUsuario(db, nome, email),
    adicionarMembro: async (casaId, usuarioId) => {
      await db.insert(membro).values({ casaId, usuarioId, papel: "membro" });
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

describe("excluirUsuario, com outro pedido no meio", () => {
  async function criarSitioEGaragem(db: Db) {
    const casas = createCasasDrizzle(db);
    const ana = await criarUsuario(db, "Ana Teste");
    const nova = {
      fuso: "America/Sao_Paulo",
      administradorId: ana,
      criadaEm: Temporal.Instant.from("2026-03-10T12:00:00Z"),
    };
    const sitio = await casas.criar({ ...nova, nome: "Sítio" });
    const garagem = await casas.criar({ ...nova, nome: "Garagem" });
    return { casas, ana, sitio, garagem };
  }

  test("deve manter todas as Casas quando alguém entra numa delas", async () => {
    const db = await createTestDatabase();
    try {
      const { casas, ana, sitio, garagem } = await criarSitioEGaragem(db);
      const bruno = await criarUsuario(db, "Bruno Teste");

      const exclusao = await db.transaction(async (tx) => {
        await tx.insert(membro).values({ casaId: garagem.id, usuarioId: bruno, papel: "membro" });
        const pedido = casas.excluirUsuario({
          usuarioId: ana,
          casasConfirmadas: [sitio.id, garagem.id],
        });
        await esperarTrava(db);
        return { pedido };
      });

      expect(await exclusao.pedido).toBe("ultimo-administrador");
      const { casas: daAna } = await casas.doUsuario(ana);
      expect(daAna.map((casa) => casa.nome).toSorted()).toEqual(["Garagem", "Sítio"]);
    } finally {
      await closeDb(db);
    }
  });

  test("deve conferir também a Casa que o Usuário acabou de criar em outro aparelho", async () => {
    const db = await createTestDatabase();
    try {
      const { casas, ana, sitio, garagem } = await criarSitioEGaragem(db);

      const exclusao = await db.transaction(async (tx) => {
        const [chacara] = await tx
          .insert(casa)
          .values({ nome: "Chácara", fuso: "America/Sao_Paulo", criadaEm: new Date() })
          .returning({ id: casa.id });
        if (!chacara) throw new Error("A Casa não foi criada.");
        await tx
          .insert(membro)
          .values({ casaId: chacara.id, usuarioId: ana, papel: "administrador" });
        const pedido = casas.excluirUsuario({
          usuarioId: ana,
          casasConfirmadas: [sitio.id, garagem.id],
        });
        await esperarTrava(db);
        return { pedido };
      });

      expect(await exclusao.pedido).toBe("casas-por-confirmar");
      expect((await casas.doUsuario(ana)).casas).toHaveLength(3);
    } finally {
      await closeDb(db);
    }
  });
});

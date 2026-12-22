import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { testarConvitesRepository } from "#/modules/casas/repository/convites-contract.ts";
import { createConvitesDrizzle } from "#/modules/casas/repository/convites-drizzle.ts";
import { casa } from "#/modules/casas/repository/schema.ts";
import { createTestDatabase, esperarTrava } from "#/test/test-database.ts";

testarConvitesRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createConvitesDrizzle(db),
    casas: createCasasDrizzle(db),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      await db.insert(user).values({ id, name: nome, email });
      return id;
    },
    excluirUsuario: async (usuarioId) => {
      await db.delete(user).where(eq(user.id, usuarioId));
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

describe("aceitar, com outro pedido no meio", () => {
  test("deve recusar o Convite da Casa que está sendo excluída", async () => {
    const db = await createTestDatabase();
    try {
      const casas = createCasasDrizzle(db);
      const convites = createConvitesDrizzle(db);
      const [ana, bruno] = [randomUUID(), randomUUID()];
      await db.insert(user).values([
        { id: ana, name: "Ana Teste", email: "ana@exemplo.com" },
        { id: bruno, name: "Bruno Teste", email: "bruno@exemplo.com" },
      ]);
      const agora = Temporal.Instant.from("2026-03-10T12:00:00Z");
      const { id: casaId } = await casas.criar({
        nome: "Casa da Praia",
        fuso: "America/Sao_Paulo",
        administradorId: ana,
        criadaEm: agora,
      });
      await convites.forCasa(casaId).criar("bruno@exemplo.com", {
        tokenHash: "hash-do-token",
        convidadoPor: { id: ana, nome: "Ana Teste" },
        enviadoEm: agora,
        expiraEm: agora.add({ hours: 24 }),
      });

      const aceite = await db.transaction(async (tx) => {
        await tx.select({ id: casa.id }).from(casa).where(eq(casa.id, casaId)).for("update");
        const pedido = convites.forCasa(casaId).aceitar("hash-do-token", bruno, agora);
        await esperarTrava(db);
        await tx.delete(casa).where(eq(casa.id, casaId));
        return { pedido };
      });

      expect(await aceite.pedido).toBe(false);
    } finally {
      await closeDb(db);
    }
  });
});

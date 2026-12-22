import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { testarConvitesRepository } from "#/modules/casas/repository/convites-contract.ts";
import { createConvitesDrizzle } from "#/modules/casas/repository/convites-drizzle.ts";
import { createTestDatabase } from "#/test/test-database.ts";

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

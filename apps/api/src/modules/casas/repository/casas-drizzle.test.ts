import { randomUUID } from "node:crypto";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { testarCasasRepository } from "#/modules/casas/repository/casas-contract.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createTestDatabase } from "#/test/test-database.ts";

testarCasasRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createCasasDrizzle(db),
    criarUsuario: async (nome) => {
      const id = randomUUID();
      await db.insert(user).values({ id, name: nome, email: `${id}@exemplo.com` });
      return id;
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

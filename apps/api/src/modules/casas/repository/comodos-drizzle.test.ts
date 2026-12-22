import { randomUUID } from "node:crypto";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { testarComodosRepository } from "#/modules/casas/repository/comodos-contract.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { createTestDatabase } from "#/test/test-database.ts";

testarComodosRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createComodosDrizzle(db),
    casas: createCasasDrizzle(db),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      await db.insert(user).values({ id, name: nome, email });
      return id;
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

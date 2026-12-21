import { randomUUID } from "node:crypto";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { testarBensRepository } from "#/modules/bens/repository/bens-contract.ts";
import { createBensDrizzle } from "#/modules/bens/repository/bens-drizzle.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { createComodosDrizzle } from "#/modules/casas/repository/comodos-drizzle.ts";
import { createTestDatabase } from "#/test/test-database.ts";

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

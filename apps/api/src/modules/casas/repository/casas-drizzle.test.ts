import { randomUUID } from "node:crypto";
import { closeDb } from "#/db/db.ts";
import { user } from "#/modules/acesso/repository/schema.ts";
import { testarCasasRepository } from "#/modules/casas/repository/casas-contract.ts";
import { createCasasDrizzle } from "#/modules/casas/repository/casas-drizzle.ts";
import { membro } from "#/modules/casas/repository/schema.ts";
import { createTestDatabase } from "#/test/test-database.ts";

testarCasasRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createCasasDrizzle(db),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      await db.insert(user).values({ id, name: nome, email: email ?? `${id}@exemplo.com` });
      return id;
    },
    adicionarMembro: async (casaId, usuarioId) => {
      await db.insert(membro).values({ casaId, usuarioId, papel: "membro" });
    },
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

import { closeDb } from "#/db/db.ts";
import { testarListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-contract.ts";
import { createListaDePermitidosDrizzle } from "#/modules/acesso/repository/lista-de-permitidos-drizzle.ts";
import { createTestDatabase } from "#/test/test-database.ts";

testarListaDePermitidosRepository("Drizzle", async () => {
  const db = await createTestDatabase();
  return {
    repository: createListaDePermitidosDrizzle(db),
    [Symbol.asyncDispose]: () => closeDb(db),
  };
});

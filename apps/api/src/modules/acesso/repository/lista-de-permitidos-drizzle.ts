import { asc, eq } from "drizzle-orm";
import type { Db } from "#/db/db.ts";
import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";
import { listaDePermitidos } from "#/modules/acesso/repository/schema.ts";

export function createListaDePermitidosDrizzle(db: Db): ListaDePermitidosRepository {
  return {
    adicionar: async (email) => {
      const inseridos = await db
        .insert(listaDePermitidos)
        .values({ email })
        .onConflictDoNothing()
        .returning();
      return inseridos.length > 0;
    },
    remover: async (email) => {
      const removidos = await db
        .delete(listaDePermitidos)
        .where(eq(listaDePermitidos.email, email))
        .returning();
      return removidos.length > 0;
    },
    contem: async (email) => {
      const [encontrado] = await db
        .select()
        .from(listaDePermitidos)
        .where(eq(listaDePermitidos.email, email));
      return encontrado !== undefined;
    },
    listar: async () => {
      const linhas = await db
        .select()
        .from(listaDePermitidos)
        .orderBy(asc(listaDePermitidos.email));
      return linhas.map((linha) => linha.email);
    },
  };
}

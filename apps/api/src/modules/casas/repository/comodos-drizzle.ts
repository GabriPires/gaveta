import { and, eq } from "drizzle-orm";
import type { Db } from "#/db/db.ts";
import { isViolacaoDeUnicidade } from "#/db/violacao-de-unicidade.ts";
import type { ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";
import { comodo } from "#/modules/casas/repository/schema.ts";

const colunasDoComodo = { id: comodo.id, nome: comodo.nome };

export function createComodosDrizzle(db: Db): ComodosRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (comodoId: string) => and(eq(comodo.id, comodoId), eq(comodo.casaId, casaId));
      return {
        todos: () => db.select(colunasDoComodo).from(comodo).where(eq(comodo.casaId, casaId)),
        criar: async (nome) => {
          // O índice único do nome na Casa barra o repetido.
          const [criado] = await db
            .insert(comodo)
            .values({ casaId, nome })
            .onConflictDoNothing()
            .returning(colunasDoComodo);
          return criado ?? "comodo-repetido";
        },
        renomear: async (comodoId, nome) => {
          try {
            const [renomeado] = await db
              .update(comodo)
              .set({ nome })
              .where(daCasa(comodoId))
              .returning(colunasDoComodo);
            return renomeado ?? null;
          } catch (erro) {
            // O índice único do nome na Casa barra o nome de outro Cômodo.
            if (isViolacaoDeUnicidade(erro)) return "comodo-repetido";
            throw erro;
          }
        },
        // Os Bens do Cômodo ficam sem Cômodo pela chave estrangeira (on delete set null).
        remover: async (comodoId) => {
          const removidos = await db
            .delete(comodo)
            .where(daCasa(comodoId))
            .returning({ id: comodo.id });
          return removidos.length > 0;
        },
      };
    },
  };
}

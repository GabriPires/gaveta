import { and, eq } from "drizzle-orm";
import {
  type LinhaDeAutoria,
  paraAutoria,
  valoresDaAlteracao,
  valoresDaCriacao,
} from "#/db/colunas-de-autoria.ts";
import type { Db } from "#/db/db.ts";
import { isViolacaoDeUnicidade } from "#/db/violacao-de-unicidade.ts";
import type { Comodo, ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";
import { comodo } from "#/modules/casas/repository/schema.ts";

const colunasDoComodo = {
  id: comodo.id,
  nome: comodo.nome,
  criadoPorId: comodo.criadoPorId,
  criadoPorNome: comodo.criadoPorNome,
  criadoEm: comodo.criadoEm,
  alteradoPorId: comodo.alteradoPorId,
  alteradoPorNome: comodo.alteradoPorNome,
  alteradoEm: comodo.alteradoEm,
};

function paraComodo({
  id,
  nome,
  ...autoria
}: { id: string; nome: string } & LinhaDeAutoria): Comodo {
  return { id, nome, autoria: paraAutoria(autoria) };
}

export function createComodosDrizzle(db: Db): ComodosRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (comodoId: string) => and(eq(comodo.id, comodoId), eq(comodo.casaId, casaId));
      return {
        todos: async () => {
          const linhas = await db
            .select(colunasDoComodo)
            .from(comodo)
            .where(eq(comodo.casaId, casaId));
          return linhas.map(paraComodo);
        },
        criar: async (nome, assinatura) => {
          // O índice único do nome na Casa barra o repetido.
          const [criado] = await db
            .insert(comodo)
            .values({ casaId, nome, ...valoresDaCriacao(assinatura) })
            .onConflictDoNothing()
            .returning(colunasDoComodo);
          return criado ? paraComodo(criado) : "comodo-repetido";
        },
        renomear: async (comodoId, nome, assinatura) => {
          try {
            const [renomeado] = await db
              .update(comodo)
              .set({ nome, ...valoresDaAlteracao(assinatura) })
              .where(daCasa(comodoId))
              .returning(colunasDoComodo);
            return renomeado ? paraComodo(renomeado) : null;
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

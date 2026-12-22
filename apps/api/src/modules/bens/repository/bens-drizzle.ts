import { type FiltroDosBens, semComodo } from "@gaveta/shared";
import { and, eq, isNull } from "drizzle-orm";
import { valoresDaAlteracao, valoresDaCriacao } from "#/db/colunas-de-autoria.ts";
import type { Db } from "#/db/db.ts";
import { segurarCasa } from "#/db/travas.ts";
import type { BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import {
  comodosSaoDaCasa,
  type Executor,
  lerBens,
  valoresDosDados,
} from "#/modules/bens/repository/linhas-dos-bens.ts";
import { bem } from "#/modules/bens/repository/schema.ts";
import { compra } from "#/modules/compras/repository/schema.ts";

function doComodo(comodoId: FiltroDosBens["comodo"]) {
  if (comodoId === undefined) return undefined;
  return comodoId === semComodo ? isNull(bem.comodoId) : eq(bem.comodoId, comodoId);
}

export function createBensDrizzle(db: Db): BensRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (bemId: string) => and(eq(bem.id, bemId), eq(bem.casaId, casaId));

      const porId = async (executor: Executor, bemId: string) => {
        const [encontrado] = await lerBens(executor, daCasa(bemId));
        return encontrado ?? null;
      };

      return {
        todos: ({ comodo } = {}) => lerBens(db, and(eq(bem.casaId, casaId), doComodo(comodo))),
        porId: (bemId) => porId(db, bemId),
        cadastrar: (dados, assinatura) =>
          db.transaction(async (tx) => {
            if (!(await comodosSaoDaCasa(tx, casaId, [dados]))) return "comodo-nao-encontrado";
            const [criado] = await tx
              .insert(bem)
              .values({ casaId, ...valoresDosDados(dados), ...valoresDaCriacao(assinatura) })
              .returning({ id: bem.id });
            const cadastrado = criado && (await porId(tx, criado.id));
            if (!cadastrado) throw new Error("O Bem não foi cadastrado.");
            return cadastrado;
          }),
        editar: (bemId, dados, assinatura) =>
          db.transaction(async (tx) => {
            // O Bem que não é desta Casa vem antes do Cômodo, como no adaptador em memória.
            if (!(await porId(tx, bemId))) return null;
            if (!(await comodosSaoDaCasa(tx, casaId, [dados]))) return "comodo-nao-encontrado";
            await tx
              .update(bem)
              .set({ ...valoresDosDados(dados), ...valoresDaAlteracao(assinatura) })
              .where(daCasa(bemId));
            return porId(tx, bemId);
          }),
        excluir: (bemId) =>
          db.transaction(async (tx) => {
            await segurarCasa(tx, casaId);
            const encontrado = await porId(tx, bemId);
            if (!encontrado) return "nao-encontrado";
            if (encontrado.compra) {
              // Com a Compra travada, os outros Bens dela não saem no meio da conferência.
              const { id: compraId } = encontrado.compra;
              await tx
                .select({ id: compra.id })
                .from(compra)
                .where(eq(compra.id, compraId))
                .for("update");
              const naCompra = await tx
                .select({ id: bem.id })
                .from(bem)
                .where(eq(bem.compraId, compraId));
              if (naCompra.length === 1 && naCompra[0]?.id === bemId) return "ultimo-da-compra";
            }
            const excluidos = await tx.delete(bem).where(daCasa(bemId)).returning({ id: bem.id });
            return excluidos.length > 0 ? "excluido" : "nao-encontrado";
          }),
      };
    },
  };
}

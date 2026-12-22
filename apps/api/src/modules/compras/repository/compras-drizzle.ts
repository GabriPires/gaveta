import type { DadosDaCompra, DadosDoBem } from "@gaveta/shared";
import { and, eq, inArray } from "drizzle-orm";
import type { Assinatura } from "#/autoria/autoria.ts";
import { paraAutoria, valoresDaAlteracao, valoresDaCriacao } from "#/db/colunas-de-autoria.ts";
import type { Db } from "#/db/db.ts";
import { segurarCasa, type Transacao } from "#/db/travas.ts";
import { bemMudou } from "#/modules/bens/bem-mudou.ts";
import {
  comodosSaoDaCasa,
  type Executor,
  lerBens,
  valoresDosDados,
} from "#/modules/bens/repository/linhas-dos-bens.ts";
import { bem } from "#/modules/bens/repository/schema.ts";
import type { ComprasRepository } from "#/modules/compras/repository/compras-repository.ts";
import { compra } from "#/modules/compras/repository/schema.ts";

/** As colunas que os dados da Compra preenchem. */
const valoresDaCompra = ({
  loja,
  data,
  valorTotal,
  formaDePagamento,
  parcelas,
}: DadosDaCompra) => ({ loja, data, valorTotal, formaDePagamento, parcelas });

export function createComprasDrizzle(db: Db): ComprasRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (compraId: string) => and(eq(compra.id, compraId), eq(compra.casaId, casaId));

      const porId = async (executor: Executor, compraId: string) => {
        const [linha] = await executor.select().from(compra).where(daCasa(compraId));
        if (!linha) return null;
        const bens = await lerBens(executor, eq(bem.compraId, compraId));
        return {
          id: linha.id,
          ...valoresDaCompra(linha),
          bens: bens.map(({ compra: _, ...daCompra }) => daCompra),
          autoria: paraAutoria(linha),
        };
      };

      const acrescentarBens = async (
        tx: Transacao,
        compraId: string,
        novos: DadosDoBem[],
        assinatura: Assinatura,
      ) => {
        if (novos.length === 0) return;
        const comuns = { casaId, compraId, ...valoresDaCriacao(assinatura) };
        await tx.insert(bem).values(novos.map((novo) => ({ ...valoresDosDados(novo), ...comuns })));
      };

      /**
       * Trava a Compra até o fim da transação: os Bens dela não entram nem saem
       * por outro pedido. `false` quando ela não é desta Casa.
       */
      const travar = async (tx: Transacao, compraId: string) => {
        const travadas = await tx
          .select({ id: compra.id })
          .from(compra)
          .where(daCasa(compraId))
          .for("update");
        return travadas.length > 0;
      };

      return {
        porId: (compraId) => porId(db, compraId),
        cadastrar: ({ bens, ...dados }, assinatura) =>
          db.transaction(async (tx) => {
            await segurarCasa(tx, casaId, assinatura.por.id);
            if (!(await comodosSaoDaCasa(tx, casaId, bens))) return "comodo-nao-encontrado";
            const [criada] = await tx
              .insert(compra)
              .values({ casaId, ...valoresDaCompra(dados), ...valoresDaCriacao(assinatura) })
              .returning({ id: compra.id });
            if (!criada) throw new Error("A Compra não foi cadastrada.");
            await acrescentarBens(tx, criada.id, bens, assinatura);
            const cadastrada = await porId(tx, criada.id);
            if (!cadastrada) throw new Error("A Compra não foi cadastrada.");
            return cadastrada;
          }),
        editar: (compraId, { bens, bensExcluidos, ...dados }, assinatura) =>
          db.transaction(async (tx) => {
            await segurarCasa(tx, casaId, assinatura.por.id);
            if (!(await travar(tx, compraId))) return null;
            const atuais = new Map(
              (await lerBens(tx, eq(bem.compraId, compraId)))
                .filter(({ id }) => !bensExcluidos.includes(id))
                .map((atual) => [atual.id, atual]),
            );
            if (bens.some(({ id }) => id !== undefined && !atuais.has(id))) {
              return "bem-nao-encontrado";
            }
            if (!(await comodosSaoDaCasa(tx, casaId, bens))) return "comodo-nao-encontrado";

            const alteracao = valoresDaAlteracao(assinatura);
            await tx
              .update(compra)
              .set({ ...valoresDaCompra(dados), ...alteracao })
              .where(daCasa(compraId));
            await tx
              .delete(bem)
              .where(and(eq(bem.compraId, compraId), inArray(bem.id, bensExcluidos)));
            for (const { id, ...editado } of bens) {
              const atual = id && atuais.get(id);
              if (!atual || !bemMudou(atual, editado)) continue;
              await tx
                .update(bem)
                .set({ ...valoresDosDados(editado), ...alteracao })
                .where(eq(bem.id, atual.id));
            }
            await acrescentarBens(
              tx,
              compraId,
              bens.filter(({ id }) => id === undefined),
              assinatura,
            );
            return porId(tx, compraId);
          }),
        excluir: (compraId, bensConfirmados) =>
          db.transaction(async (tx) => {
            await segurarCasa(tx, casaId);
            if (!(await travar(tx, compraId))) return "nao-encontrada";
            const daCompra = await tx
              .select({ id: bem.id })
              .from(bem)
              .where(eq(bem.compraId, compraId));
            if (daCompra.some(({ id }) => !bensConfirmados.includes(id))) {
              return "bens-por-confirmar";
            }
            // Os Bens vão junto pela chave estrangeira (on delete cascade).
            await tx.delete(compra).where(daCasa(compraId));
            return "excluida";
          }),
      };
    },
  };
}

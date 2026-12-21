import { type DadosDoBem, type FiltroDosBens, semComodo } from "@gaveta/shared";
import { and, eq, isNull, type SQL } from "drizzle-orm";
import { paraAutoria, valoresDaAlteracao, valoresDaCriacao } from "#/db/colunas-de-autoria.ts";
import type { Db } from "#/db/db.ts";
import type { Bem, BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import { bem } from "#/modules/bens/repository/schema.ts";
import { comodo } from "#/modules/casas/repository/schema.ts";

/** Um Db ou uma transação dele. */
type Executor = Pick<Db, "select">;

const colunasDoBem = {
  id: bem.id,
  nome: bem.nome,
  marca: bem.marca,
  modelo: bem.modelo,
  numeroDeSerie: bem.numeroDeSerie,
  valor: bem.valor,
  comodoId: comodo.id,
  comodoNome: comodo.nome,
  criadoPorId: bem.criadoPorId,
  criadoPorNome: bem.criadoPorNome,
  criadoEm: bem.criadoEm,
  alteradoPorId: bem.alteradoPorId,
  alteradoPorNome: bem.alteradoPorNome,
  alteradoEm: bem.alteradoEm,
};

function bensComComodo(executor: Executor, onde: SQL | undefined) {
  return executor
    .select(colunasDoBem)
    .from(bem)
    .leftJoin(comodo, eq(comodo.id, bem.comodoId))
    .where(onde);
}

type LinhaDoBem = Awaited<ReturnType<typeof bensComComodo>>[number];

function paraBem({ comodoId, comodoNome, ...linha }: LinhaDoBem): Bem {
  return {
    id: linha.id,
    nome: linha.nome,
    marca: linha.marca,
    modelo: linha.modelo,
    numeroDeSerie: linha.numeroDeSerie,
    comodo: comodoId !== null && comodoNome !== null ? { id: comodoId, nome: comodoNome } : null,
    valor: linha.valor,
    autoria: paraAutoria(linha),
  };
}

const valoresDosDados = ({ nome, marca, modelo, numeroDeSerie, comodoId, valor }: DadosDoBem) => ({
  nome,
  marca,
  modelo,
  numeroDeSerie,
  comodoId,
  valor,
});

function doComodo(comodoId: FiltroDosBens["comodo"]) {
  if (comodoId === undefined) return undefined;
  return comodoId === semComodo ? isNull(bem.comodoId) : eq(bem.comodoId, comodoId);
}

export function createBensDrizzle(db: Db): BensRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (bemId: string) => and(eq(bem.id, bemId), eq(bem.casaId, casaId));

      const porId = async (executor: Executor, bemId: string) => {
        const [linha] = await bensComComodo(executor, daCasa(bemId));
        return linha ? paraBem(linha) : null;
      };

      /**
       * Se o Cômodo é desta Casa. Na transação, segura o Cômodo até o fim dela:
       * removê-lo no meio espera o Bem ser gravado, e então o deixa sem Cômodo.
       */
      const comodoDaCasa = async (executor: Executor, comodoId: string | null) => {
        if (comodoId === null) return true;
        const [encontrado] = await executor
          .select({ id: comodo.id })
          .from(comodo)
          .where(and(eq(comodo.id, comodoId), eq(comodo.casaId, casaId)))
          .for("key share");
        return encontrado !== undefined;
      };

      return {
        todos: async ({ comodo: comodoId } = {}) => {
          const linhas = await bensComComodo(db, and(eq(bem.casaId, casaId), doComodo(comodoId)));
          return linhas.map(paraBem);
        },
        porId: (bemId) => porId(db, bemId),
        cadastrar: (dados, assinatura) =>
          db.transaction(async (tx) => {
            if (!(await comodoDaCasa(tx, dados.comodoId))) return "comodo-nao-encontrado";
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
            if (!(await comodoDaCasa(tx, dados.comodoId))) return "comodo-nao-encontrado";
            await tx
              .update(bem)
              .set({ ...valoresDosDados(dados), ...valoresDaAlteracao(assinatura) })
              .where(daCasa(bemId));
            return porId(tx, bemId);
          }),
        excluir: async (bemId) => {
          const excluidos = await db.delete(bem).where(daCasa(bemId)).returning({ id: bem.id });
          return excluidos.length > 0;
        },
      };
    },
  };
}

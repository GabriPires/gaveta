import type { DadosDoBem } from "@gaveta/shared";
import { and, eq, inArray, type SQL } from "drizzle-orm";
import { paraAutoria } from "#/db/colunas-de-autoria.ts";
import type { Db } from "#/db/db.ts";
import type { Transacao } from "#/db/travas.ts";
import type { Bem } from "#/modules/bens/repository/bens-repository.ts";
import { bem } from "#/modules/bens/repository/schema.ts";
import { comodo } from "#/modules/casas/repository/schema.ts";
import { compra } from "#/modules/compras/repository/schema.ts";

// Como um Bem é lido e gravado, para os adaptadores dos Bens e das Compras.

/** Um Db ou uma transação dele. */
export type Executor = Pick<Db, "select">;

const colunasDoBem = {
  id: bem.id,
  nome: bem.nome,
  marca: bem.marca,
  modelo: bem.modelo,
  numeroDeSerie: bem.numeroDeSerie,
  valor: bem.valor,
  comodo: { id: comodo.id, nome: comodo.nome },
  compra: { id: compra.id, loja: compra.loja, data: compra.data },
  criadoPorId: bem.criadoPorId,
  criadoPorNome: bem.criadoPorNome,
  criadoEm: bem.criadoEm,
  alteradoPorId: bem.alteradoPorId,
  alteradoPorNome: bem.alteradoPorNome,
  alteradoEm: bem.alteradoEm,
};

/** Os Bens que atendem à condição, cada um com o Cômodo e a Compra dele. */
export async function lerBens(executor: Executor, onde: SQL | undefined): Promise<Bem[]> {
  const linhas = await executor
    .select(colunasDoBem)
    .from(bem)
    .leftJoin(comodo, eq(comodo.id, bem.comodoId))
    .leftJoin(compra, eq(compra.id, bem.compraId))
    .where(onde);
  return linhas.map((linha) => ({
    id: linha.id,
    nome: linha.nome,
    marca: linha.marca,
    modelo: linha.modelo,
    numeroDeSerie: linha.numeroDeSerie,
    comodo: linha.comodo,
    valor: linha.valor,
    compra: linha.compra,
    autoria: paraAutoria(linha),
  }));
}

/** As colunas que os dados do Bem preenchem. */
export const valoresDosDados = ({
  nome,
  marca,
  modelo,
  numeroDeSerie,
  comodoId,
  valor,
}: DadosDoBem) => ({ nome, marca, modelo, numeroDeSerie, comodoId, valor });

/**
 * Se o Cômodo de cada Bem é desta Casa. Segura os Cômodos até o fim da
 * transação, sempre na mesma ordem: remover um deles no meio espera os Bens
 * serem gravados, e então os deixa sem Cômodo.
 */
export async function comodosSaoDaCasa(
  tx: Transacao,
  casaId: string,
  bens: Pick<DadosDoBem, "comodoId">[],
): Promise<boolean> {
  const ids = [...new Set(bens.flatMap(({ comodoId }) => comodoId ?? []))];
  if (ids.length === 0) return true;
  const encontrados = await tx
    .select({ id: comodo.id })
    .from(comodo)
    .where(and(inArray(comodo.id, ids), eq(comodo.casaId, casaId)))
    .orderBy(comodo.id)
    .for("key share");
  return encontrados.length === ids.length;
}

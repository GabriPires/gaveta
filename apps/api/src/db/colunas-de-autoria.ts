import { text, timestamp } from "drizzle-orm/pg-core";
import type { Assinatura, Autoria } from "#/autoria/autoria.ts";
import { user } from "#/modules/acesso/repository/schema.ts";

const instante = (name: string) => timestamp(name, { withTimezone: true });

/**
 * Quem fez, guardado como o id e o nome que o Usuário tinha ao fazer (ADR 0014).
 * Sem o Usuário (quando ele exclui o acesso), o id vira `null`, e o nome fica.
 */
export const colunasDoAutor = (prefixo: string) => ({
  id: text(`${prefixo}_id`).references(() => user.id, { onDelete: "set null" }),
  nome: text(`${prefixo}_nome`).notNull(),
});

/**
 * As colunas da autoria, que todo registro da Casa tem: quem criou e quando, e
 * quem alterou por último e quando. Sem o Usuário (quando ele exclui o acesso),
 * o id vira `null`, e o nome fica.
 */
export function colunasDeAutoria() {
  const criadoPor = colunasDoAutor("criado_por");
  const alteradoPor = colunasDoAutor("alterado_por");
  return {
    criadoPorId: criadoPor.id,
    criadoPorNome: criadoPor.nome,
    criadoEm: instante("criado_em").notNull(),
    alteradoPorId: alteradoPor.id,
    alteradoPorNome: alteradoPor.nome,
    alteradoEm: instante("alterado_em").notNull(),
  };
}

/** As colunas de `colunasDeAutoria` lidas de uma linha. */
export interface LinhaDeAutoria {
  criadoPorId: string | null;
  criadoPorNome: string;
  criadoEm: Date;
  alteradoPorId: string | null;
  alteradoPorNome: string;
  alteradoEm: Date;
}

const paraInstante = (data: Date) => Temporal.Instant.fromEpochMilliseconds(data.getTime());
/** O instante como o `Date` que o Drizzle grava num `timestamptz`. */
const paraDateDoBanco = (instante: Temporal.Instant) => new Date(instante.epochMilliseconds);

/** A autoria lida de uma linha com as colunas de `colunasDeAutoria`. */
export function paraAutoria(linha: LinhaDeAutoria): Autoria {
  return {
    criadoPor: { id: linha.criadoPorId, nome: linha.criadoPorNome },
    criadoEm: paraInstante(linha.criadoEm),
    alteradoPor: { id: linha.alteradoPorId, nome: linha.alteradoPorNome },
    alteradoEm: paraInstante(linha.alteradoEm),
  };
}

/** Os valores da alteração, para gravar quem alterou por último e quando. */
export function valoresDaAlteracao({ por, em }: Assinatura) {
  return { alteradoPorId: por.id, alteradoPorNome: por.nome, alteradoEm: paraDateDoBanco(em) };
}

/** Os valores da criação: quem cria é também quem alterou por último. */
export function valoresDaCriacao({ por, em }: Assinatura) {
  return {
    criadoPorId: por.id,
    criadoPorNome: por.nome,
    criadoEm: paraDateDoBanco(em),
    ...valoresDaAlteracao({ por, em }),
  };
}

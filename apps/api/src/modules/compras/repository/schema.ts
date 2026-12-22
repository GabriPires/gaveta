import { formasDePagamento } from "@gaveta/shared";
import { date, index, integer, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { colunasDeAutoria } from "#/db/colunas-de-autoria.ts";
import { casa } from "#/modules/casas/repository/schema.ts";

export const formaDePagamento = pgEnum("forma_de_pagamento", formasDePagamento);

/**
 * As aquisições da Casa. Os Bens apontam para a Compra (`bem.compra_id`), e
 * toda Compra tem pelo menos um: quem garante são os adaptadores.
 */
export const compra = pgTable(
  "compra",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    casaId: uuid("casa_id")
      .notNull()
      .references(() => casa.id, { onDelete: "cascade" }),
    loja: text("loja").notNull(),
    /** Uma data do calendário, sem fuso (ADR 0013). */
    data: date("data", { mode: "string" }).notNull(),
    /** Em centavos (ADR 0005). */
    valorTotal: integer("valor_total").notNull(),
    formaDePagamento: formaDePagamento("forma_de_pagamento").notNull(),
    parcelas: integer("parcelas").notNull(),
    ...colunasDeAutoria(),
  },
  (table) => [index("compra_casa_id_idx").on(table.casaId)],
);

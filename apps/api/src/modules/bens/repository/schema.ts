import { index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { colunasDeAutoria } from "#/db/colunas-de-autoria.ts";
import { casa, comodo } from "#/modules/casas/repository/schema.ts";
import { compra } from "#/modules/compras/repository/schema.ts";

/**
 * Os objetos duráveis da Casa. Quando o Cômodo é removido, o Bem fica sem
 * Cômodo; quando a Compra é excluída, os Bens dela vão junto.
 */
export const bem = pgTable(
  "bem",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    casaId: uuid("casa_id")
      .notNull()
      .references(() => casa.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    marca: text("marca"),
    modelo: text("modelo"),
    numeroDeSerie: text("numero_de_serie"),
    /** Sempre um Cômodo da mesma Casa: o adaptador confere antes de gravar. */
    comodoId: uuid("comodo_id").references(() => comodo.id, { onDelete: "set null" }),
    /** Em centavos (ADR 0005). */
    valor: integer("valor"),
    /** A Compra em que o Bem veio, da mesma Casa. `null` no Bem sem Compra. */
    compraId: uuid("compra_id").references(() => compra.id, { onDelete: "cascade" }),
    ...colunasDeAutoria(),
  },
  (table) => [
    index("bem_casa_id_idx").on(table.casaId),
    index("bem_comodo_id_idx").on(table.comodoId),
    index("bem_compra_id_idx").on(table.compraId),
  ],
);

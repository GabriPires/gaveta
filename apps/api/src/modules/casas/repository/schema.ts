import { papeis } from "@gaveta/shared";
import {
  foreignKey,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "#/modules/acesso/repository/schema.ts";

export const papel = pgEnum("papel", papeis);

export const casa = pgTable("casa", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  /** Um identificador IANA, como America/Sao_Paulo (ADR 0013). */
  fuso: text("fuso").notNull(),
  criadaEm: timestamp("criada_em", { withTimezone: true }).notNull(),
});

/** Quem participa de cada Casa, e com que papel. */
export const membro = pgTable(
  "membro",
  {
    casaId: uuid("casa_id")
      .notNull()
      .references(() => casa.id, { onDelete: "cascade" }),
    usuarioId: text("usuario_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    papel: papel("papel").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.casaId, table.usuarioId] }),
    index("membro_usuario_id_idx").on(table.usuarioId),
  ],
);

/**
 * A última Casa que cada Usuário usou, onde o Gaveta abre. Ela aponta para a
 * participação, e não só para a Casa: quem deixa de ser Membro perde a linha junto.
 */
export const ultimaCasa = pgTable(
  "ultima_casa",
  {
    usuarioId: text("usuario_id").primaryKey(),
    casaId: uuid("casa_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.casaId, table.usuarioId],
      foreignColumns: [membro.casaId, membro.usuarioId],
    }).onDelete("cascade"),
  ],
);

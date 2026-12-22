import { papeis } from "@gaveta/shared";
import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { colunasDeAutoria, colunasDoAutor } from "#/db/colunas-de-autoria.ts";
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

const instante = (name: string) => timestamp(name, { withTimezone: true });

/** O Administrador que mandou o link que vale agora. */
const convidadoPor = colunasDoAutor("convidado_por");

/**
 * O pedido de um Administrador para alguém entrar na Casa. Do token do link,
 * só o hash fica aqui. Aberto é o Convite nem aceito nem cancelado; um e-mail
 * tem no máximo um aberto em cada Casa.
 */
export const convite = pgTable(
  "convite",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    casaId: uuid("casa_id")
      .notNull()
      .references(() => casa.id, { onDelete: "cascade" }),
    /** Em minúsculas, como o Better Auth guarda o e-mail do Usuário. */
    email: text("email").notNull(),
    convidadoPorId: convidadoPor.id,
    convidadoPorNome: convidadoPor.nome,
    /** O SHA-256 do token, em hexadecimal. */
    tokenHash: text("token_hash").notNull().unique(),
    enviadoEm: instante("enviado_em").notNull(),
    expiraEm: instante("expira_em").notNull(),
    aceitoEm: instante("aceito_em"),
    canceladoEm: instante("cancelado_em"),
  },
  (table) => [
    uniqueIndex("convite_aberto_por_email_idx")
      .on(table.casaId, table.email)
      .where(sql`${table.aceitoEm} is null and ${table.canceladoEm} is null`),
    index("convite_email_idx").on(table.email),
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

/**
 * Os lugares da Casa onde os Bens ficam. Um nome não se repete na Casa, sem
 * diferenciar maiúsculas.
 */
export const comodo = pgTable(
  "comodo",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    casaId: uuid("casa_id")
      .notNull()
      .references(() => casa.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    ...colunasDeAutoria(),
  },
  (table) => [uniqueIndex("comodo_nome_por_casa_idx").on(table.casaId, sql`lower(${table.nome})`)],
);

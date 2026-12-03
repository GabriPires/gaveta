import { bigint, boolean, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// As tabelas do Better Auth (ADR 0008), no formato que o adaptador do Drizzle
// espera: o nome de cada export é o do modelo dele (user, session, account,
// verification, rateLimit). Os instantes ficam em UTC, como timestamptz (ADR 0013).

const instante = (name: string) => timestamp(name, { withTimezone: true });

/** O Usuário. */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: instante("created_at").notNull().defaultNow(),
  updatedAt: instante("updated_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: instante("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: instante("created_at").notNull().defaultNow(),
    updatedAt: instante("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);

/** Onde fica o hash da senha (providerId "credential"). */
export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: instante("access_token_expires_at"),
    refreshTokenExpiresAt: instante("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: instante("created_at").notNull().defaultNow(),
    updatedAt: instante("updated_at").notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: instante("expires_at").notNull(),
    createdAt: instante("created_at").notNull().defaultNow(),
    updatedAt: instante("updated_at").notNull().defaultNow(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

/** As tentativas por IP e rota, para o limite de tentativas sobreviver a um reinício. */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** Os e-mails que podem se cadastrar sem Convite, sempre em minúsculas. */
export const listaDePermitidos = pgTable("lista_de_permitidos", {
  email: text("email").primaryKey(),
});

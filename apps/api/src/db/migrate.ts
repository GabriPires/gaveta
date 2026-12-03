import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { closeDb, createDb } from "#/db/db.ts";
import { loadEnvOrExit } from "#/env.ts";

const migrationsFolder = fileURLToPath(new URL("./migrations", import.meta.url));

/** Aplica as migrations geradas pelo drizzle-kit que o banco ainda não tem. */
export async function applyMigrations(url: string): Promise<void> {
  const db = createDb(url);
  try {
    await migrate(db, { migrationsFolder });
  } finally {
    await closeDb(db);
  }
}

if (import.meta.main) {
  const env = loadEnvOrExit(process.env);
  await applyMigrations(env.DATABASE_URL);
  console.log("Migrations aplicadas.");
}

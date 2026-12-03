import { defineConfig } from "drizzle-kit";

// Só o `generate` passa pelo drizzle-kit. As migrations são aplicadas por
// `pnpm db:migrate` (src/db/migrate.ts), e o `push` é proibido (ADR 0005).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
});

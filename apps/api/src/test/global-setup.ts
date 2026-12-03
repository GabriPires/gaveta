import { PostgreSqlContainer } from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";
import { applyMigrations } from "#/db/migrate.ts";

declare module "vitest" {
  export interface ProvidedContext {
    /** O banco modelo, já migrado, do qual cada teste copia o seu. */
    postgresTemplateUrl: string;
  }
}

/** Sobe um Postgres para a rodada de testes inteira e aplica as migrations no banco modelo. */
export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer("postgres:18-alpine")
    .withDatabase("gaveta_template")
    .start();
  await applyMigrations(container.getConnectionUri());
  project.provide("postgresTemplateUrl", container.getConnectionUri());

  return async () => {
    await container.stop();
  };
}

import { randomUUID } from "node:crypto";
import { testarCasasRepository } from "#/modules/casas/repository/casas-contract.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";

testarCasasRepository("em memória", async () => ({
  repository: createCasasEmMemoria(),
  criarUsuario: async () => randomUUID(),
  [Symbol.asyncDispose]: async () => {},
}));

import { randomUUID } from "node:crypto";
import { createBancoEmMemoria } from "#/db/banco-em-memoria.ts";
import { createBensEmMemoria } from "#/modules/bens/repository/bens-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";
import { testarComprasRepository } from "#/modules/compras/repository/compras-contract.ts";
import { createComprasEmMemoria } from "#/modules/compras/repository/compras-em-memoria.ts";

testarComprasRepository("em memória", async () => {
  const banco = createBancoEmMemoria();
  return {
    repository: createComprasEmMemoria(banco),
    bens: createBensEmMemoria(banco),
    casas: createCasasEmMemoria(banco),
    comodos: createComodosEmMemoria(banco),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      banco.usuarios.set(id, { nome, email });
      return id;
    },
    [Symbol.asyncDispose]: async () => {},
  };
});

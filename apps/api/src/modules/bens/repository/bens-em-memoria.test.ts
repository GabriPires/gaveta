import { randomUUID } from "node:crypto";
import { testarBensRepository } from "#/modules/bens/repository/bens-contract.ts";
import { createBensEmMemoria } from "#/modules/bens/repository/bens-em-memoria.ts";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";

testarBensRepository("em memória", async () => {
  const banco = createBancoEmMemoria();
  return {
    repository: createBensEmMemoria(banco),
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

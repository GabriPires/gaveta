import { randomUUID } from "node:crypto";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { testarComodosRepository } from "#/modules/casas/repository/comodos-contract.ts";
import { createComodosEmMemoria } from "#/modules/casas/repository/comodos-em-memoria.ts";

testarComodosRepository("em memória", async () => {
  const banco = createBancoEmMemoria();
  return {
    repository: createComodosEmMemoria(banco),
    casas: createCasasEmMemoria(banco),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      banco.usuarios.set(id, { nome, email });
      return id;
    },
    [Symbol.asyncDispose]: async () => {},
  };
});

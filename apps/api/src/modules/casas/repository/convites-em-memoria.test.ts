import { randomUUID } from "node:crypto";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";
import { testarConvitesRepository } from "#/modules/casas/repository/convites-contract.ts";
import { createConvitesEmMemoria } from "#/modules/casas/repository/convites-em-memoria.ts";

testarConvitesRepository("em memória", async () => {
  const banco = createBancoEmMemoria();
  return {
    repository: createConvitesEmMemoria(banco),
    casas: createCasasEmMemoria(banco),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      banco.usuarios.set(id, { nome, email });
      return id;
    },
    excluirUsuario: async (usuarioId) => {
      banco.usuarios.delete(usuarioId);
    },
    [Symbol.asyncDispose]: async () => {},
  };
});

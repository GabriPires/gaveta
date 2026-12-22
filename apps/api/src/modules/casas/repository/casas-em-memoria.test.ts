import { randomUUID } from "node:crypto";
import { createBancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";
import { testarCasasRepository } from "#/modules/casas/repository/casas-contract.ts";
import { createCasasEmMemoria } from "#/modules/casas/repository/casas-em-memoria.ts";

testarCasasRepository("em memória", async () => {
  const banco = createBancoEmMemoria();
  return {
    repository: createCasasEmMemoria(banco),
    criarUsuario: async (nome, email) => {
      const id = randomUUID();
      banco.usuarios.set(id, { nome, email: email ?? `${id}@exemplo.com` });
      return id;
    },
    adicionarMembro: async (casaId, usuarioId) => {
      banco.membros.push({ casaId, usuarioId, papel: "membro" });
    },
    [Symbol.asyncDispose]: async () => {},
  };
});

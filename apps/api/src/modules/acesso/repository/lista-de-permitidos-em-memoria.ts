import type { ListaDePermitidosRepository } from "#/modules/acesso/repository/lista-de-permitidos-repository.ts";

/** O adaptador de teste da Lista de permitidos. */
export function createListaDePermitidosEmMemoria(): ListaDePermitidosRepository {
  const emails = new Set<string>();
  return {
    adicionar: async (email) => {
      if (emails.has(email)) return false;
      emails.add(email);
      return true;
    },
    remover: async (email) => emails.delete(email),
    contem: async (email) => emails.has(email),
    listar: async () => [...emails].sort(),
  };
}

import { randomUUID } from "node:crypto";
import {
  type BancoEmMemoria,
  createBancoEmMemoria,
  membroDe,
} from "#/modules/casas/repository/banco-em-memoria.ts";
import type { CasasRepository } from "#/modules/casas/repository/casas-repository.ts";

/** O adaptador de teste das Casas, sobre o banco em memória que os Convites também usam. */
export function createCasasEmMemoria(
  banco: BancoEmMemoria = createBancoEmMemoria(),
): CasasRepository {
  // Quem deixa de ser Membro perde a última Casa junto, como no banco.
  const ultimaDe = (usuarioId: string) => {
    const casaId = banco.ultimas.get(usuarioId);
    return casaId !== undefined && membroDe(banco, casaId, usuarioId) ? casaId : null;
  };

  return {
    criar: async ({ nome, fuso, administradorId }) => {
      const casa = { id: randomUUID(), nome, fuso };
      banco.casas.set(casa.id, casa);
      banco.membros.push({ casaId: casa.id, usuarioId: administradorId, papel: "administrador" });
      return { ...casa };
    },
    doUsuario: async (usuarioId) => ({
      casas: banco.membros
        .filter((membro) => membro.usuarioId === usuarioId)
        .flatMap(({ casaId, papel }) => {
          const casa = banco.casas.get(casaId);
          return casa ? [{ ...casa, papel }] : [];
        }),
      ultimaCasaId: ultimaDe(usuarioId),
    }),
    forCasa: (casaId) => ({
      doMembro: async (usuarioId) => {
        const casa = banco.casas.get(casaId);
        const membro = membroDe(banco, casaId, usuarioId);
        return casa && membro ? { ...casa, papel: membro.papel } : null;
      },
      usar: async (usuarioId) => {
        if (!membroDe(banco, casaId, usuarioId)) return false;
        banco.ultimas.set(usuarioId, casaId);
        return true;
      },
    }),
  };
}

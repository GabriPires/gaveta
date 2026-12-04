import { randomUUID } from "node:crypto";
import type { Papel } from "@gaveta/shared";
import type { Casa, CasasRepository } from "#/modules/casas/repository/casas-repository.ts";

interface Membro {
  casaId: string;
  usuarioId: string;
  papel: Papel;
}

/** O adaptador de teste das Casas. */
export function createCasasEmMemoria(): CasasRepository {
  const casas = new Map<string, Casa>();
  const membros: Membro[] = [];
  /** A última Casa de cada Usuário. */
  const ultimas = new Map<string, string>();

  const membroDe = (casaId: string, usuarioId: string) =>
    membros.find((membro) => membro.casaId === casaId && membro.usuarioId === usuarioId);

  // Quem deixa de ser Membro perde a última Casa junto, como no banco.
  const ultimaDe = (usuarioId: string) => {
    const casaId = ultimas.get(usuarioId);
    return casaId !== undefined && membroDe(casaId, usuarioId) ? casaId : null;
  };

  return {
    criar: async ({ nome, fuso, administradorId }) => {
      const casa = { id: randomUUID(), nome, fuso };
      casas.set(casa.id, casa);
      membros.push({ casaId: casa.id, usuarioId: administradorId, papel: "administrador" });
      return { ...casa };
    },
    doUsuario: async (usuarioId) => ({
      casas: membros
        .filter((membro) => membro.usuarioId === usuarioId)
        .flatMap(({ casaId, papel }) => {
          const casa = casas.get(casaId);
          return casa ? [{ ...casa, papel }] : [];
        }),
      ultimaCasaId: ultimaDe(usuarioId),
    }),
    forCasa: (casaId) => ({
      doMembro: async (usuarioId) => {
        const casa = casas.get(casaId);
        const membro = membroDe(casaId, usuarioId);
        return casa && membro ? { ...casa, papel: membro.papel } : null;
      },
      usar: async (usuarioId) => {
        if (!membroDe(casaId, usuarioId)) return false;
        ultimas.set(usuarioId, casaId);
        return true;
      },
    }),
  };
}

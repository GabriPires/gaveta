import { randomUUID } from "node:crypto";
import {
  type BancoEmMemoria,
  createBancoEmMemoria,
  type MembroEmMemoria,
  membroDe,
} from "#/modules/casas/repository/banco-em-memoria.ts";
import type { CasasRepository, Membro } from "#/modules/casas/repository/casas-repository.ts";
import { recusaDaSaida, situacaoDaSaida } from "#/modules/casas/situacao-da-saida.ts";

/** O adaptador de teste das Casas, sobre o banco em memória que os Convites também usam. */
export function createCasasEmMemoria(
  banco: BancoEmMemoria = createBancoEmMemoria(),
): CasasRepository {
  // Quem deixa de ser Membro perde a última Casa junto, como no banco.
  const ultimaDe = (usuarioId: string) => {
    const casaId = banco.ultimas.get(usuarioId);
    return casaId !== undefined && membroDe(banco, casaId, usuarioId) ? casaId : null;
  };

  const paraMembro = ({ usuarioId, papel }: MembroEmMemoria): Membro => {
    const usuario = banco.usuarios.get(usuarioId);
    return { usuarioId, nome: usuario?.nome ?? "", email: usuario?.email ?? "", papel };
  };

  const membrosDa = (casaId: string) => banco.membros.filter((membro) => membro.casaId === casaId);

  const excluirCasa = (casaId: string) => {
    const deOutra = (linha: { casaId: string }) => linha.casaId !== casaId;
    banco.membros = banco.membros.filter(deOutra);
    banco.convites = banco.convites.filter(deOutra);
    banco.comodos = banco.comodos.filter(deOutra);
    return banco.casas.delete(casaId);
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
    excluirUsuario: async ({ usuarioId, casasConfirmadas }) => {
      const saidas = banco.membros
        .filter((membro) => membro.usuarioId === usuarioId)
        .map(({ casaId }) => ({ casaId, situacao: situacaoDaSaida(membrosDa(casaId), usuarioId) }));
      const recusa = recusaDaSaida(saidas, casasConfirmadas);
      if (recusa) return recusa;

      for (const { casaId, situacao } of saidas) {
        if (situacao === "sozinho") excluirCasa(casaId);
      }
      banco.membros = banco.membros.filter((membro) => membro.usuarioId !== usuarioId);
      banco.usuarios.delete(usuarioId);
      return "excluido";
    },
    forCasa: (casaId) => {
      return {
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
        membros: async () => membrosDa(casaId).map(paraMembro),
        mudarPapel: async (usuarioId, papel) => {
          const membro = membroDe(banco, casaId, usuarioId);
          if (!membro) return null;
          if (papel === "membro" && situacaoDaSaida(membrosDa(casaId), usuarioId) !== "livre") {
            return "ultimo-administrador";
          }
          membro.papel = papel;
          return paraMembro(membro);
        },
        removerMembro: async (usuarioId) => {
          const situacao = situacaoDaSaida(membrosDa(casaId), usuarioId);
          if (situacao === null) return "nao-encontrado";
          if (situacao !== "livre") return "ultimo-administrador";
          banco.membros = banco.membros.filter(
            (membro) => membro.casaId !== casaId || membro.usuarioId !== usuarioId,
          );
          return "removido";
        },
        editar: async (dados) => {
          const casa = banco.casas.get(casaId);
          if (!casa) return null;
          Object.assign(casa, dados);
          return { ...casa };
        },
        excluir: async () => excluirCasa(casaId),
      };
    },
  };
}

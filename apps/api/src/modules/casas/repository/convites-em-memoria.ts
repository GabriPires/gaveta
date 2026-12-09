import { randomUUID } from "node:crypto";
import {
  type BancoEmMemoria,
  type ConviteEmMemoria,
  membroDe,
} from "#/modules/casas/repository/banco-em-memoria.ts";
import type {
  Convite,
  ConvitesRepository,
} from "#/modules/casas/repository/convites-repository.ts";

function semToken({ tokenHash: _, ...convite }: ConviteEmMemoria): Convite {
  return { ...convite };
}

const aberto = (convite: Convite) => convite.aceitoEm === null && convite.canceladoEm === null;

const pendenteEm = (convite: Convite, agora: Temporal.Instant) =>
  aberto(convite) && Temporal.Instant.compare(convite.expiraEm, agora) > 0;

/** O adaptador de teste dos Convites, sobre o banco em memória das Casas. */
export function createConvitesEmMemoria(banco: BancoEmMemoria): ConvitesRepository {
  return {
    forCasa: (casaId) => {
      const abertoDaCasa = (conviteId: string) =>
        banco.convites.find((c) => c.id === conviteId && c.casaId === casaId && aberto(c));
      return {
        criar: async (email, { tokenHash, convidadoPorId, enviadoEm, expiraEm }) => {
          // Na mesma ordem do adaptador do Drizzle: ser Membro vem antes do Convite aberto.
          const membros = banco.membros.filter((membro) => membro.casaId === casaId);
          if (membros.some((membro) => banco.usuarios.get(membro.usuarioId)?.email === email)) {
            return "ja-e-membro";
          }
          const daCasa = banco.convites.filter((c) => c.casaId === casaId);
          if (daCasa.some((c) => c.email === email && aberto(c))) return "convite-aberto";
          const convite: ConviteEmMemoria = {
            id: randomUUID(),
            casaId,
            email,
            convidadoPorId,
            enviadoEm,
            expiraEm,
            aceitoEm: null,
            canceladoEm: null,
            tokenHash,
          };
          banco.convites.push(convite);
          return semToken(convite);
        },
        abertos: async () =>
          banco.convites
            .filter((c) => c.casaId === casaId && aberto(c))
            .toSorted((a, b) => Temporal.Instant.compare(b.enviadoEm, a.enviadoEm))
            .map(semToken),
        reenviar: async (conviteId, { tokenHash, convidadoPorId, enviadoEm, expiraEm }) => {
          const convite = abertoDaCasa(conviteId);
          if (!convite) return null;
          Object.assign(convite, { tokenHash, convidadoPorId, enviadoEm, expiraEm });
          return semToken(convite);
        },
        cancelar: async (conviteId, canceladoEm) => {
          const convite = abertoDaCasa(conviteId);
          if (!convite) return false;
          convite.canceladoEm = canceladoEm;
          return true;
        },
        aceitar: async (tokenHash, usuarioId, aceitoEm) => {
          const convite = banco.convites.find(
            (c) => c.tokenHash === tokenHash && c.casaId === casaId && pendenteEm(c, aceitoEm),
          );
          if (!convite) return false;
          convite.aceitoEm = aceitoEm;
          if (!membroDe(banco, casaId, usuarioId)) {
            banco.membros.push({ casaId, usuarioId, papel: "membro" });
          }
          return true;
        },
      };
    },
    porToken: async (tokenHash) => {
      const convite = banco.convites.find((c) => c.tokenHash === tokenHash);
      if (!convite) return null;
      const usuarios = [...banco.usuarios.values()];
      return {
        ...semToken(convite),
        nomeDaCasa: banco.casas.get(convite.casaId)?.nome ?? "",
        nomeDeQuemConvidou: banco.usuarios.get(convite.convidadoPorId)?.nome ?? "",
        temAcesso: usuarios.some((usuario) => usuario.email === convite.email),
      };
    },
    temPendente: async (email, agora) =>
      banco.convites.some((c) => c.email === email && pendenteEm(c, agora)),
  };
}

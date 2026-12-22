import { randomUUID } from "node:crypto";
import { type DadosDoBem, semComodo } from "@gaveta/shared";
import type { Autoria } from "#/autoria/autoria.ts";
import type { Bem, BensRepository } from "#/modules/bens/repository/bens-repository.ts";
import type { BancoEmMemoria } from "#/modules/casas/repository/banco-em-memoria.ts";

interface BemEmMemoria extends DadosDoBem {
  id: string;
  casaId: string;
  autoria: Autoria;
}

/**
 * O adaptador de teste dos Bens. Os Bens ficam numa lista própria, e os
 * Cômodos vêm do banco em memória das Casas: o Bem cujo Cômodo foi removido
 * deixa de achá-lo e fica sem Cômodo, como no banco (on delete set null).
 */
export function createBensEmMemoria(banco: BancoEmMemoria): BensRepository {
  const bens: BemEmMemoria[] = [];

  return {
    forCasa: (casaId) => {
      const comodoDaCasa = (comodoId: string | null) =>
        banco.comodos.find((comodo) => comodo.id === comodoId && comodo.casaId === casaId);

      const paraBem = ({ casaId: _, comodoId, autoria, ...dados }: BemEmMemoria): Bem => {
        const comodo = comodoDaCasa(comodoId);
        return {
          ...dados,
          comodo: comodo ? { id: comodo.id, nome: comodo.nome } : null,
          autoria: { ...autoria },
        };
      };

      const daCasa = () => bens.filter((bem) => bem.casaId === casaId);

      return {
        todos: async ({ comodo } = {}) =>
          daCasa()
            .map(paraBem)
            .filter((bem) =>
              comodo === undefined
                ? true
                : comodo === semComodo
                  ? bem.comodo === null
                  : bem.comodo?.id === comodo,
            ),
        porId: async (bemId) => {
          const bem = daCasa().find((b) => b.id === bemId);
          return bem ? paraBem(bem) : null;
        },
        cadastrar: async (dados, { por, em }) => {
          if (dados.comodoId !== null && !comodoDaCasa(dados.comodoId)) {
            return "comodo-nao-encontrado";
          }
          const bem: BemEmMemoria = {
            ...dados,
            id: randomUUID(),
            casaId,
            autoria: {
              criadoPor: { ...por },
              criadoEm: em,
              alteradoPor: { ...por },
              alteradoEm: em,
            },
          };
          bens.push(bem);
          return paraBem(bem);
        },
        editar: async (bemId, dados, { por, em }) => {
          const bem = daCasa().find((b) => b.id === bemId);
          if (!bem) return null;
          if (dados.comodoId !== null && !comodoDaCasa(dados.comodoId)) {
            return "comodo-nao-encontrado";
          }
          Object.assign(bem, dados, {
            autoria: { ...bem.autoria, alteradoPor: { ...por }, alteradoEm: em },
          });
          return paraBem(bem);
        },
        excluir: async (bemId) => {
          const indice = bens.findIndex((b) => b.id === bemId && b.casaId === casaId);
          if (indice === -1) return false;
          bens.splice(indice, 1);
          return true;
        },
      };
    },
  };
}

import { randomUUID } from "node:crypto";
import { autoriaDaAlteracao, autoriaDaCriacao } from "#/autoria/autoria.ts";
import type { BancoEmMemoria, ComodoEmMemoria } from "#/db/banco-em-memoria.ts";
import type { Comodo, ComodosRepository } from "#/modules/casas/repository/comodos-repository.ts";

const semCasa = ({ casaId: _, ...comodo }: ComodoEmMemoria): Comodo => ({
  ...comodo,
  autoria: { ...comodo.autoria },
});

/** Como o índice único do banco compara os nomes: sem diferenciar maiúsculas. */
const chaveDoNome = (nome: string) => nome.toLocaleLowerCase("pt-BR");

/** O adaptador de teste dos Cômodos, sobre o banco em memória das Casas. */
export function createComodosEmMemoria(banco: BancoEmMemoria): ComodosRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = () => banco.comodos.filter((comodo) => comodo.casaId === casaId);
      const repetido = (nome: string, exceto?: string) =>
        daCasa().some(
          (outro) => outro.id !== exceto && chaveDoNome(outro.nome) === chaveDoNome(nome),
        );
      return {
        todos: async () => daCasa().map(semCasa),
        criar: async (nome, assinatura) => {
          if (repetido(nome)) return "comodo-repetido";
          const comodo = {
            id: randomUUID(),
            casaId,
            nome,
            autoria: autoriaDaCriacao(assinatura),
          };
          banco.comodos.push(comodo);
          return semCasa(comodo);
        },
        renomear: async (comodoId, nome, assinatura) => {
          const comodo = daCasa().find((c) => c.id === comodoId);
          if (!comodo) return null;
          if (repetido(nome, comodoId)) return "comodo-repetido";
          comodo.nome = nome;
          comodo.autoria = autoriaDaAlteracao(comodo.autoria, assinatura);
          return semCasa(comodo);
        },
        // Os Bens em memória deixam de achar o Cômodo removido, como no banco (on delete set null).
        remover: async (comodoId) => {
          const indice = banco.comodos.findIndex((c) => c.id === comodoId && c.casaId === casaId);
          if (indice === -1) return false;
          banco.comodos.splice(indice, 1);
          return true;
        },
      };
    },
  };
}

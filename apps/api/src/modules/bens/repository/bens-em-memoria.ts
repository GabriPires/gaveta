import { randomUUID } from "node:crypto";
import { type DadosDoBem, semComodo } from "@gaveta/shared";
import { type Assinatura, autoriaDaCriacao } from "#/autoria/autoria.ts";
import type { BancoEmMemoria, BemEmMemoria } from "#/db/banco-em-memoria.ts";
import type { Bem, BensRepository } from "#/modules/bens/repository/bens-repository.ts";

/**
 * O Bem guardado, com o Cômodo e a Compra dele. O Bem cujo Cômodo foi removido
 * deixa de achá-lo e fica sem Cômodo, como no banco (on delete set null).
 */
export function lerBemEmMemoria(
  banco: BancoEmMemoria,
  { casaId: _, comodoId, compraId, autoria, ...dados }: BemEmMemoria,
): Bem {
  const comodo = banco.comodos.find(({ id }) => id === comodoId);
  const compra = banco.compras.find(({ id }) => id === compraId);
  return {
    ...dados,
    comodo: comodo ? { id: comodo.id, nome: comodo.nome } : null,
    compra: compra ? { id: compra.id, loja: compra.loja, data: compra.data } : null,
    autoria: { ...autoria },
  };
}

/** Se o Cômodo de cada Bem é desta Casa. */
export const comodosSaoDaCasaEmMemoria = (
  banco: BancoEmMemoria,
  casaId: string,
  bens: Pick<DadosDoBem, "comodoId">[],
) =>
  bens.every(
    ({ comodoId }) =>
      comodoId === null || banco.comodos.some((c) => c.id === comodoId && c.casaId === casaId),
  );

/** Guarda um Bem novo, sem conferir o Cômodo. */
export function guardarBemEmMemoria(
  banco: BancoEmMemoria,
  dados: DadosDoBem,
  { casaId, compraId }: { casaId: string; compraId: string | null },
  assinatura: Assinatura,
): BemEmMemoria {
  const bem = {
    ...dados,
    id: randomUUID(),
    casaId,
    compraId,
    autoria: autoriaDaCriacao(assinatura),
  };
  banco.bens.push(bem);
  return bem;
}

/** O adaptador de teste dos Bens. */
export function createBensEmMemoria(banco: BancoEmMemoria): BensRepository {
  const { bens } = banco;

  return {
    forCasa: (casaId) => {
      const daCasa = () => bens.filter((bem) => bem.casaId === casaId);
      const ler = (bem: BemEmMemoria) => lerBemEmMemoria(banco, bem);

      return {
        todos: async ({ comodo } = {}) =>
          daCasa()
            .map(ler)
            .filter((bem) =>
              comodo === undefined
                ? true
                : comodo === semComodo
                  ? bem.comodo === null
                  : bem.comodo?.id === comodo,
            ),
        porId: async (bemId) => {
          const bem = daCasa().find((b) => b.id === bemId);
          return bem ? ler(bem) : null;
        },
        cadastrar: async (dados, assinatura) => {
          if (!comodosSaoDaCasaEmMemoria(banco, casaId, [dados])) return "comodo-nao-encontrado";
          return ler(guardarBemEmMemoria(banco, dados, { casaId, compraId: null }, assinatura));
        },
        editar: async (bemId, dados, { por, em }) => {
          const bem = daCasa().find((b) => b.id === bemId);
          if (!bem) return null;
          if (!comodosSaoDaCasaEmMemoria(banco, casaId, [dados])) return "comodo-nao-encontrado";
          Object.assign(bem, dados, {
            autoria: { ...bem.autoria, alteradoPor: { ...por }, alteradoEm: em },
          });
          return ler(bem);
        },
        excluir: async (bemId) => {
          const bem = daCasa().find((b) => b.id === bemId);
          if (!bem) return "nao-encontrado";
          const naCompra = bens.filter((b) => b.compraId === bem.compraId);
          if (bem.compraId !== null && naCompra.length === 1) return "ultimo-da-compra";
          bens.splice(bens.indexOf(bem), 1);
          return "excluido";
        },
      };
    },
  };
}

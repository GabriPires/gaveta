import { randomUUID } from "node:crypto";
import { type Assinatura, type Autoria, autoriaDaCriacao } from "#/autoria/autoria.ts";
import type { BancoEmMemoria, BemEmMemoria, CompraEmMemoria } from "#/db/banco-em-memoria.ts";
import { bemMudou } from "#/modules/bens/bem-mudou.ts";
import {
  comodosSaoDaCasaEmMemoria,
  guardarBemEmMemoria,
  lerBemEmMemoria,
} from "#/modules/bens/repository/bens-em-memoria.ts";
import type { Compra, ComprasRepository } from "#/modules/compras/repository/compras-repository.ts";

const alteradaPor = (autoria: Autoria, { por, em }: Assinatura): Autoria => ({
  ...autoria,
  alteradoPor: { ...por },
  alteradoEm: em,
});

/** O adaptador de teste das Compras, sobre os mesmos Bens do adaptador dos Bens. */
export function createComprasEmMemoria(banco: BancoEmMemoria): ComprasRepository {
  return {
    forCasa: (casaId) => {
      const daCasa = (compraId: string) =>
        banco.compras.find((compra) => compra.id === compraId && compra.casaId === casaId);

      const bensDa = (compraId: string) => banco.bens.filter((bem) => bem.compraId === compraId);

      const excluirBens = (excluidos: BemEmMemoria[]) => {
        for (const bem of excluidos) banco.bens.splice(banco.bens.indexOf(bem), 1);
      };

      const ler = ({ casaId: _, autoria, ...dados }: CompraEmMemoria): Compra => ({
        ...dados,
        bens: bensDa(dados.id).map((bem) => {
          const { compra: _compra, ...daCompra } = lerBemEmMemoria(banco, bem);
          return daCompra;
        }),
        autoria: { ...autoria },
      });

      return {
        porId: async (compraId) => {
          const compra = daCasa(compraId);
          return compra ? ler(compra) : null;
        },
        cadastrar: async ({ bens, ...dados }, assinatura) => {
          if (!comodosSaoDaCasaEmMemoria(banco, casaId, bens)) return "comodo-nao-encontrado";
          const compra = {
            ...dados,
            id: randomUUID(),
            casaId,
            autoria: autoriaDaCriacao(assinatura),
          };
          banco.compras.push(compra);
          for (const novo of bens) {
            guardarBemEmMemoria(banco, novo, { casaId, compraId: compra.id }, assinatura);
          }
          return ler(compra);
        },
        editar: async (compraId, { bens, bensExcluidos, ...dados }, assinatura) => {
          const compra = daCasa(compraId);
          if (!compra) return null;
          const ficam = bensDa(compraId).filter((bem) => !bensExcluidos.includes(bem.id));
          if (bens.some(({ id }) => id !== undefined && !ficam.some((bem) => bem.id === id))) {
            return "bem-nao-encontrado";
          }
          if (!comodosSaoDaCasaEmMemoria(banco, casaId, bens)) return "comodo-nao-encontrado";

          Object.assign(compra, dados, { autoria: alteradaPor(compra.autoria, assinatura) });
          excluirBens(bensDa(compraId).filter((bem) => !ficam.includes(bem)));
          for (const { id, ...editado } of bens) {
            const atual = ficam.find((bem) => bem.id === id);
            if (!atual) {
              guardarBemEmMemoria(banco, editado, { casaId, compraId }, assinatura);
            } else if (bemMudou(lerBemEmMemoria(banco, atual), editado)) {
              Object.assign(atual, editado, { autoria: alteradaPor(atual.autoria, assinatura) });
            }
          }
          return ler(compra);
        },
        excluir: async (compraId, bensConfirmados) => {
          const compra = daCasa(compraId);
          if (!compra) return "nao-encontrada";
          const daCompra = bensDa(compraId);
          if (daCompra.some(({ id }) => !bensConfirmados.includes(id))) return "bens-por-confirmar";
          excluirBens(daCompra);
          banco.compras.splice(banco.compras.indexOf(compra), 1);
          return "excluida";
        },
      };
    },
  };
}

import type { EdicaoDaCompra } from "@gaveta/shared";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { isBemNaoEncontrado } from "@/api/bens";
import {
  cadastrarCompra,
  editarCompra,
  excluirCompra,
  getCompra,
  isBensPorConfirmar,
  isCompraNaoEncontrada,
  isCompraSemBem,
} from "@/api/compras";
import { bensQueryOptions } from "@/modules/bens/hooks/use-bens";

/**
 * A Compra traz os Bens dela, e por isso fica sob a chave dos Bens: quem os
 * atualiza (editar um Bem, renomear um Cômodo) atualiza as Compras junto.
 */
export function compraQueryOptions(casaId: string, compraId: string) {
  return queryOptions({
    queryKey: [...bensQueryOptions(casaId).queryKey, "compra", compraId],
    queryFn: () => getCompra(casaId, compraId),
  });
}

/** Busca a Compra como ela está agora na Casa. `null` quando não dá para saber. */
export function useBuscarCompra(casaId: string) {
  const queryClient = useQueryClient();
  return (compraId: string) =>
    queryClient.fetchQuery(compraQueryOptions(casaId, compraId)).catch(() => null);
}

/**
 * Busca de novo a lista dos Bens, mesmo sem nenhuma tela a mostrando: quem sai
 * da Compra para os Bens já a encontra em dia.
 */
function useAtualizarListaDosBens(casaId: string) {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: bensQueryOptions(casaId).queryKey,
      exact: true,
      refetchType: "all",
    });
}

/**
 * Salva a Compra com os Bens dela: cadastra ou, com `compraId`, edita. Só as
 * recusas que mudam o que há na Casa buscam os Bens de novo: sem conexão, a
 * tela já devolve o formulário.
 */
export function useSalvarCompra(casaId: string, compraId?: string) {
  const queryClient = useQueryClient();
  const atualizarLista = useAtualizarListaDosBens(casaId);
  return useMutation({
    mutationFn: ({ bensExcluidos, ...compra }: EdicaoDaCompra) =>
      compraId
        ? editarCompra(casaId, compraId, { ...compra, bensExcluidos })
        : cadastrarCompra(casaId, compra),
    onSuccess: ({ id }) =>
      Promise.all([
        atualizarLista(),
        queryClient.invalidateQueries({ queryKey: compraQueryOptions(casaId, id).queryKey }),
      ]),
    onError: (error) => {
      if (isCompraNaoEncontrada(error) || isBemNaoEncontrado(error) || isCompraSemBem(error)) {
        return atualizarLista();
      }
    },
  });
}

/** Exclui a Compra com os Bens de `bensConfirmados`, os que a confirmação listou. */
export function useExcluirCompra(casaId: string, compraId: string) {
  const queryClient = useQueryClient();
  const atualizarLista = useAtualizarListaDosBens(casaId);
  return useMutation({
    mutationFn: (bensConfirmados: string[]) => excluirCompra(casaId, compraId, { bensConfirmados }),
    onSuccess: atualizarLista,
    onError: (error) => {
      if (isCompraNaoEncontrada(error)) return atualizarLista();
      if (isBensPorConfirmar(error)) {
        return queryClient.invalidateQueries({
          queryKey: compraQueryOptions(casaId, compraId).queryKey,
        });
      }
    },
  });
}

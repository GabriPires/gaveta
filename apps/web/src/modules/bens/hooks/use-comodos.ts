import type { NomeDoComodo } from "@gaveta/shared";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { criarComodo, getComodos, removerComodo, renomearComodo } from "@/api/comodos";
import { bensQueryOptions } from "@/modules/bens/hooks/use-bens";

export function comodosQueryOptions(casaId: string) {
  return queryOptions({
    queryKey: ["casas", casaId, "comodos"],
    queryFn: () => getComodos(casaId),
  });
}

/** Busca os Cômodos como estão agora na Casa. `null` quando não dá para saber. */
export function useBuscarComodos(casaId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.fetchQuery(comodosQueryOptions(casaId)).catch(() => null);
}

/**
 * Cada ação sobre os Cômodos termina com as listas da API. Os Bens entram
 * junto: cada um mostra o nome do seu Cômodo, e um Cômodo removido os deixa sem
 * Cômodo.
 */
export function useAtualizarComodos(casaId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: comodosQueryOptions(casaId).queryKey }),
      queryClient.invalidateQueries({ queryKey: bensQueryOptions(casaId).queryKey }),
    ]);
}

export function useCriarComodo(casaId: string) {
  const atualizar = useAtualizarComodos(casaId);
  return useMutation({
    mutationFn: (novo: NomeDoComodo) => criarComodo(casaId, novo),
    onSuccess: atualizar,
  });
}

export function useRenomearComodo(casaId: string, comodoId: string) {
  const atualizar = useAtualizarComodos(casaId);
  return useMutation({
    mutationFn: (novo: NomeDoComodo) => renomearComodo(casaId, comodoId, novo),
    onSettled: atualizar,
  });
}

export function useRemoverComodo(casaId: string, comodoId: string) {
  const atualizar = useAtualizarComodos(casaId);
  return useMutation({
    mutationFn: () => removerComodo(casaId, comodoId),
    onSettled: atualizar,
  });
}

import type { DadosDoBem } from "@gaveta/shared";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { cadastrarBem, editarBem, excluirBem, getBens } from "@/api/bens";

export function bensQueryOptions(casaId: string) {
  return queryOptions({
    queryKey: ["casas", casaId, "bens"],
    queryFn: () => getBens(casaId),
  });
}

/** Cada ação sobre os Bens termina com a lista da API, que pode ter mudado por outro caminho. */
export function useAtualizarBens(casaId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: bensQueryOptions(casaId).queryKey });
}

export function useCadastrarBem(casaId: string) {
  const atualizar = useAtualizarBens(casaId);
  return useMutation({
    mutationFn: (dados: DadosDoBem) => cadastrarBem(casaId, dados),
    onSuccess: atualizar,
  });
}

export function useEditarBem(casaId: string, bemId: string) {
  const atualizar = useAtualizarBens(casaId);
  return useMutation({
    mutationFn: (dados: DadosDoBem) => editarBem(casaId, bemId, dados),
    onSettled: atualizar,
  });
}

export function useExcluirBem(casaId: string) {
  const atualizar = useAtualizarBens(casaId);
  return useMutation({
    mutationFn: (bemId: string) => excluirBem(casaId, bemId),
    onSettled: atualizar,
  });
}

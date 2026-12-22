import type { DadosDaCasa, ExclusaoDaCasa } from "@gaveta/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { editarCasa, excluirCasa } from "@/api/casas";
import { useAbrirOutraCasa } from "@/modules/casas/hooks/use-abrir-outra-casa";
import { casaQueryOptions, casasQueryOptions } from "@/modules/casas/hooks/use-casas";

/** Troca o nome e o fuso da Casa. */
export function useEditarCasa(casaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: DadosDaCasa) => editarCasa(casaId, dados),
    onSuccess: async (casa) => {
      queryClient.setQueryData(casaQueryOptions(casaId).queryKey, casa);
      await queryClient.invalidateQueries({ queryKey: casasQueryOptions.queryKey, exact: true });
    },
  });
}

/** Exclui a Casa, com o nome dela digitado para confirmar, e abre outra. */
export function useExcluirCasa(casaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pedido: ExclusaoDaCasa) => excluirCasa(casaId, pedido),
    onSuccess: useAbrirOutraCasa(casaId),
    // A Casa pode ter mudado de nome por outro caminho.
    onError: () => queryClient.invalidateQueries({ queryKey: casasQueryOptions.queryKey }),
  });
}

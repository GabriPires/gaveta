import { useMutation, useQueryClient } from "@tanstack/react-query";
import { criarCasa } from "@/api/casas";
import { casaQueryOptions, casasQueryOptions } from "@/modules/casas/hooks/use-casas";

export function useCriarCasa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: criarCasa,
    onSuccess: async (casa) => {
      queryClient.setQueryData(casaQueryOptions(casa.id).queryKey, casa);
      await queryClient.invalidateQueries({ queryKey: casasQueryOptions.queryKey, exact: true });
    },
  });
}

import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";

/**
 * Deixa para trás a Casa de que o Usuário saiu, ou que ele excluiu: o Gaveta
 * abre na última Casa dele, ou leva a criar a primeira, e nada da Casa antiga
 * fica no cache.
 */
export function useAbrirOutraCasa(casaId: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await navigate({ to: "/", replace: true });
    queryClient.removeQueries({ queryKey: casaQueryOptions(casaId).queryKey });
  };
}

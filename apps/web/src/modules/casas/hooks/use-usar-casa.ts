import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usarCasa } from "@/api/casas";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

/** Guarda a Casa aberta como a última usada, para o Gaveta voltar a abrir nela. */
export function useUsarCasa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usarCasa,
    // A lista já sabe qual é a última Casa, sem buscar de novo.
    onSuccess: (_, casaId) =>
      queryClient.setQueryData(casasQueryOptions.queryKey, (casas) =>
        casas ? { ...casas, ultimaCasaId: casaId } : casas,
      ),
  });
}

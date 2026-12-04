import { useMutation, useQueryClient } from "@tanstack/react-query";
import { entrar } from "@/api/acesso";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";

export function useEntrar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: entrar,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessaoQueryOptions.queryKey }),
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sair } from "@/api/acesso";

export function useSair() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sair,
    // Nada do Usuário que saiu fica no cache deste aparelho.
    onSuccess: () => queryClient.clear(),
  });
}

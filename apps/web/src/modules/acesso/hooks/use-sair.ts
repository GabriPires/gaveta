import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { sair } from "@/api/acesso";

/** Sai do Gaveta e volta para a tela de entrada. */
export function useSair() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: sair,
    onSuccess: () => {
      // Nada do Usuário que saiu fica no cache deste aparelho.
      queryClient.clear();
      return navigate({ to: "/entrar" });
    },
  });
}

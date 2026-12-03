import { useMutation } from "@tanstack/react-query";
import { cadastrar } from "@/api/acesso";

export function useCadastrar() {
  return useMutation({ mutationFn: cadastrar });
}

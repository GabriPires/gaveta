import { useMutation } from "@tanstack/react-query";
import { criarNovaSenha } from "@/api/acesso";

export function useCriarNovaSenha() {
  return useMutation({ mutationFn: criarNovaSenha });
}

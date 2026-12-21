import { useMutation } from "@tanstack/react-query";
import { pedirNovaSenha } from "@/api/acesso";

export function usePedirNovaSenha() {
  return useMutation({ mutationFn: pedirNovaSenha });
}

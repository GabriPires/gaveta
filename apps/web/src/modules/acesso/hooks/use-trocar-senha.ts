import { useMutation } from "@tanstack/react-query";
import { trocarSenha } from "@/api/acesso";

export function useTrocarSenha() {
  return useMutation({ mutationFn: trocarSenha });
}

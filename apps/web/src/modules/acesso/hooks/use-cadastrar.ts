import type { Cadastro } from "@gaveta/shared";
import { useMutation } from "@tanstack/react-query";
import { cadastrar } from "@/api/acesso";

export function useCadastrar() {
  return useMutation({ mutationFn: (cadastro: Cadastro) => cadastrar(cadastro) });
}

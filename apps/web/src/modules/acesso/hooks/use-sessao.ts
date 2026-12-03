import { queryOptions, useQuery } from "@tanstack/react-query";
import { getSessao } from "@/api/acesso";

export const sessaoQueryOptions = queryOptions({
  queryKey: ["sessao"],
  queryFn: getSessao,
  // Entrar, sair e confirmar o e-mail atualizam a sessão na hora; fora isso, ela muda pouco.
  staleTime: 60_000,
});

export function useSessao() {
  return useQuery(sessaoQueryOptions);
}

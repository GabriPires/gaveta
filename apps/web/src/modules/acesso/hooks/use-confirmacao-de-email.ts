import { queryOptions, useQuery } from "@tanstack/react-query";
import { confirmarEmail } from "@/api/acesso";

/** Uma vez por token: o link abre a sessão só no primeiro uso. */
export function confirmacaoDeEmailQueryOptions(token: string) {
  return queryOptions({
    queryKey: ["confirmacao-de-email", token],
    queryFn: async () => {
      await confirmarEmail(token);
      return true;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
}

export function useConfirmacaoDeEmail(token: string) {
  return useQuery(confirmacaoDeEmailQueryOptions(token));
}

import { queryOptions, useQuery } from "@tanstack/react-query";
import { getSaude } from "@/api/saude";

export const saudeQueryOptions = queryOptions({
  queryKey: ["saude"],
  queryFn: getSaude,
  // A tela mostra o estado de agora: com a API fora do ar, diz isso na hora.
  retry: false,
});

export function useSaude() {
  return useQuery(saudeQueryOptions);
}

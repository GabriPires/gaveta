import { queryOptions } from "@tanstack/react-query";
import { getCasa, getCasas } from "@/api/casas";

export const casasQueryOptions = queryOptions({
  queryKey: ["casas"],
  queryFn: getCasas,
});

export function casaQueryOptions(casaId: string) {
  return queryOptions({
    queryKey: ["casas", casaId],
    queryFn: () => getCasa(casaId),
  });
}

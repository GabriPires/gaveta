import type { NovoConvite } from "@gaveta/shared";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelarConvite, convidar, getConvites, reenviarConvite } from "@/api/convites";

export function convitesQueryOptions(casaId: string) {
  return queryOptions({
    queryKey: ["casas", casaId, "convites"],
    queryFn: () => getConvites(casaId),
  });
}

/** Cada ação sobre os Convites termina com a lista da API, que pode ter mudado por outro caminho. */
function useAtualizarConvites(casaId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: convitesQueryOptions(casaId).queryKey });
}

export function useConvidar(casaId: string) {
  const atualizar = useAtualizarConvites(casaId);
  return useMutation({
    mutationFn: (novo: NovoConvite) => convidar(casaId, novo),
    onSuccess: atualizar,
  });
}

export function useReenviarConvite(casaId: string) {
  const atualizar = useAtualizarConvites(casaId);
  return useMutation({
    mutationFn: (conviteId: string) => reenviarConvite(casaId, conviteId),
    onSettled: atualizar,
  });
}

export function useCancelarConvite(casaId: string) {
  const atualizar = useAtualizarConvites(casaId);
  return useMutation({
    mutationFn: (conviteId: string) => cancelarConvite(casaId, conviteId),
    onSettled: atualizar,
  });
}

import type { Papel } from "@gaveta/shared";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMembros, mudarPapel, removerMembro, sairDaCasa } from "@/api/membros";
import { useAbrirOutraCasa } from "@/modules/casas/hooks/use-abrir-outra-casa";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

export function membrosQueryOptions(casaId: string) {
  return queryOptions({
    queryKey: ["casas", casaId, "membros"],
    queryFn: () => getMembros(casaId),
  });
}

/**
 * Cada ação sobre os Membros termina com o que a API diz agora, inclusive o
 * papel do próprio Usuário, que vem com as Casas e decide o que a tela mostra.
 */
function useAtualizarMembros() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: casasQueryOptions.queryKey });
}

export function useMudarPapel(casaId: string) {
  const atualizar = useAtualizarMembros();
  return useMutation({
    mutationFn: ({ usuarioId, papel }: { usuarioId: string; papel: Papel }) =>
      mudarPapel(casaId, usuarioId, { papel }),
    onSettled: atualizar,
  });
}

export function useRemoverMembro(casaId: string) {
  const atualizar = useAtualizarMembros();
  return useMutation({
    mutationFn: (usuarioId: string) => removerMembro(casaId, usuarioId),
    onSettled: atualizar,
  });
}

/** Sai da Casa e abre outra. */
export function useSairDaCasa(casaId: string) {
  const atualizar = useAtualizarMembros();
  return useMutation({
    mutationFn: () => sairDaCasa(casaId),
    onSuccess: useAbrirOutraCasa(casaId),
    onError: atualizar,
  });
}

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { excluirAcesso, getExclusaoDoAcesso } from "@/api/acesso";

/** O que a exclusão do acesso faria com cada Casa do Usuário. */
export const exclusaoDoAcessoQueryOptions = queryOptions({
  queryKey: ["exclusao-do-acesso"],
  queryFn: getExclusaoDoAcesso,
  // Cada vez que a conferência abre, as Casas vêm da API: a pessoa decide pelo que vale agora.
  gcTime: 0,
});

/** Exclui o acesso e volta para a tela de entrada. */
export function useExcluirAcesso() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: excluirAcesso,
    onSuccess: () => {
      // Nada do Usuário que excluiu o acesso fica no cache deste aparelho.
      queryClient.clear();
      return navigate({ to: "/entrar", search: { acessoExcluido: true } });
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: exclusaoDoAcessoQueryOptions.queryKey }),
  });
}

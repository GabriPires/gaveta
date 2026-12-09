import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { cadastrar, entrar, sair } from "@/api/acesso";
import { aceitarConvite, getConviteDoLink } from "@/api/convites";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

const chaveDoLink = "convite-do-link";

/** O Convite do link, ou `null` quando nenhum Convite tem o token. */
export function conviteDoLinkQueryOptions(token: string) {
  return queryOptions({
    queryKey: [chaveDoLink, token],
    queryFn: () => getConviteDoLink(token),
  });
}

/** O que falta para aceitar: criar o acesso, entrar com ele, ou só aceitar com a sessão aberta. */
export type PedidoDeAceite =
  | { passo: "criar"; nome: string; senha: string }
  | { passo: "entrar"; senha: string }
  | { passo: "aceitar" };

/**
 * Aceita o Convite do link e abre a Casa dele. Quem ainda não tem acesso o cria
 * com o e-mail do Convite (que já sai confirmado) e entra; quem tem, entra.
 */
export function useAceitarPeloLink(token: string, email: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async (pedido: PedidoDeAceite) => {
      if (pedido.passo === "criar") {
        await cadastrar({ nome: pedido.nome, email, senha: pedido.senha }, token);
      }
      if (pedido.passo !== "aceitar") await entrar({ email, senha: pedido.senha });
      return aceitarConvite(token);
    },
    onSuccess: async ({ casaId }) => {
      await queryClient.invalidateQueries({ queryKey: sessaoQueryOptions.queryKey });
      // A Casa do Convite entra no seletor.
      queryClient.removeQueries({ queryKey: casasQueryOptions.queryKey });
      await navigate({ to: "/casas/$casaId", params: { casaId } });
    },
    // Algum passo foi recusado: a tela volta a mostrar o Convite e a sessão como estão agora.
    onError: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: conviteDoLinkQueryOptions(token).queryKey }),
        queryClient.invalidateQueries({ queryKey: sessaoQueryOptions.queryKey }),
      ]),
  });
}

/** Sai da sessão de outro e-mail, sem sair da tela do Convite. */
export function useSairDoLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sair,
    onSuccess: () => {
      // Nada de quem saiu fica no cache deste aparelho; o Convite do link continua na tela.
      queryClient.removeQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] !== chaveDoLink && queryKey[0] !== sessaoQueryOptions.queryKey[0],
      });
      queryClient.setQueryData(sessaoQueryOptions.queryKey, null);
    },
  });
}

import { createFileRoute, redirect } from "@tanstack/react-router";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";

/** As telas que exigem sessão. Sem ela, leva para a entrada e volta depois. */
export const Route = createFileRoute("/_autenticado")({
  beforeLoad: async ({ context, location }) => {
    const sessao = await context.queryClient.fetchQuery(sessaoQueryOptions);
    if (!sessao) throw redirect({ to: "/entrar", search: { redirect: location.href } });
    return { sessao };
  },
});

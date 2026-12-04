import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { isCasaNaoEncontrada } from "@/api/casas";
import { CasaLayout } from "@/modules/casas/components/casa-layout";
import { casaQueryOptions, casasQueryOptions } from "@/modules/casas/hooks/use-casas";

/** As telas de uma Casa, dentro da casca com o seletor. Cada uma mostra só os dados desta Casa. */
export const Route = createFileRoute("/_autenticado/casas/$casaId")({
  loader: async ({ context, params }) => {
    try {
      await Promise.all([
        context.queryClient.ensureQueryData(casaQueryOptions(params.casaId)),
        context.queryClient.ensureQueryData(casasQueryOptions),
      ]);
    } catch (error) {
      if (!isCasaNaoEncontrada(error)) throw error;
      // A Casa não existe ou não é do Usuário: o Gaveta abre na última Casa dele.
      context.queryClient.removeQueries({ queryKey: casasQueryOptions.queryKey });
      throw redirect({ to: "/", replace: true });
    }
  },
  component: function CasaRoute() {
    const { casaId } = Route.useParams();
    const { sessao } = Route.useRouteContext();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { data: doUsuario } = useSuspenseQuery(casasQueryOptions);
    return (
      <CasaLayout casa={casa} casas={doUsuario.casas} usuario={sessao.usuario}>
        <Outlet />
      </CasaLayout>
    );
  },
});

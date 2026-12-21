import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PreferenciasPage } from "@/modules/acesso/preferencias-page";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";

/** As Preferências do Usuário, dentro da casca da Casa aberta. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/preferencias")({
  component: function PreferenciasRoute() {
    const { casaId } = Route.useParams();
    const { sessao } = Route.useRouteContext();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    return <PreferenciasPage casa={casa} usuario={sessao.usuario} />;
  },
});

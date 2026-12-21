import { createFileRoute } from "@tanstack/react-router";
import { PreferenciasPage } from "@/modules/acesso/preferencias-page";

/** As Preferências do Usuário, dentro da casca da Casa aberta. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/preferencias")({
  component: function PreferenciasRoute() {
    const { casaId } = Route.useParams();
    const { sessao } = Route.useRouteContext();
    return <PreferenciasPage casaId={casaId} usuario={sessao.usuario} />;
  },
});

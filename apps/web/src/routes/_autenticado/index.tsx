import { createFileRoute } from "@tanstack/react-router";
import { InicioPage } from "@/modules/inicio/inicio-page";

export const Route = createFileRoute("/_autenticado/")({
  component: function InicioRoute() {
    return <InicioPage sessao={Route.useRouteContext().sessao} />;
  },
});

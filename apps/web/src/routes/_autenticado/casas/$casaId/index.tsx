import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";
import { PainelPage } from "@/modules/painel/painel-page";

export const Route = createFileRoute("/_autenticado/casas/$casaId/")({
  component: function PainelRoute() {
    const { casaId } = Route.useParams();
    return <PainelPage casa={useSuspenseQuery(casaQueryOptions(casaId)).data} />;
  },
});

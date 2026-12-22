import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";
import { NovaCompraPage } from "@/modules/compras/nova-compra-page";

/** O cadastro de uma Compra. Todo Membro cadastra. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/compras/nova")({
  // O Cômodo em que a pessoa estava ao começar.
  validateSearch: z.object({ comodo: z.uuid().optional().catch(undefined) }),
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(comodosQueryOptions(params.casaId)),
  component: function NovaCompraRoute() {
    const { casaId } = Route.useParams();
    const { comodo } = Route.useSearch();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { data: comodos } = useSuspenseQuery(comodosQueryOptions(casaId));
    return <NovaCompraPage casa={casa} comodos={comodos} comodo={comodo} />;
  },
});

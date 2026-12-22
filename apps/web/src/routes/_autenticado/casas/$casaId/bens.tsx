import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BensPage } from "@/modules/bens/bens-page";
import { buscaDosBensSchema } from "@/modules/bens/busca-dos-bens";
import { bensQueryOptions } from "@/modules/bens/hooks/use-bens";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";

/** Os Bens da Casa, guardados por Cômodo. Todo Membro cadastra, edita e exclui. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/bens")({
  validateSearch: buscaDosBensSchema,
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(bensQueryOptions(params.casaId)),
      context.queryClient.ensureQueryData(comodosQueryOptions(params.casaId)),
    ]),
  component: function BensRoute() {
    const { casaId } = Route.useParams();
    const busca = Route.useSearch();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { data: bens } = useSuspenseQuery(bensQueryOptions(casaId));
    const { data: comodos } = useSuspenseQuery(comodosQueryOptions(casaId));
    return <BensPage casa={casa} bens={bens} comodos={comodos} busca={busca} />;
  },
});

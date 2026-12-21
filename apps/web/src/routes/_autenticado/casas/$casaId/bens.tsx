import { semComodo } from "@gaveta/shared";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BensPage, todosOsBens } from "@/modules/bens/bens-page";
import { bensQueryOptions } from "@/modules/bens/hooks/use-bens";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";

/** Os Bens da Casa, guardados por Cômodo. Todo Membro cadastra, edita e exclui. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/bens")({
  validateSearch: z.object({
    /**
     * A gaveta aberta: um Cômodo, `nenhum` (os Bens sem Cômodo) ou `todos`. No
     * celular, sem ela, a tela mostra os Cômodos.
     */
    comodo: z
      .union([z.uuid(), z.literal(semComodo), z.literal(todosOsBens)])
      .optional()
      .catch(undefined),
    /** O Bem aberto. */
    bem: z.uuid().optional().catch(undefined),
    /** O formulário de cadastrar aberto. */
    novo: z.boolean().optional().catch(undefined),
    /** O formulário de editar o Bem aberto. */
    editar: z.boolean().optional().catch(undefined),
  }),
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

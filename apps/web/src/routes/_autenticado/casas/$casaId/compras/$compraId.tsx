import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { isCompraNaoEncontrada } from "@/api/compras";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";
import { CompraPage } from "@/modules/compras/compra-page";
import { compraQueryOptions } from "@/modules/compras/hooks/use-compras";
import { compraAusente, paraOsBens } from "@/modules/compras/saida-da-compra";

/** Uma Compra da Casa, com os Bens dela. Todo Membro edita e exclui. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/compras/$compraId")({
  // `editar` abre o formulário no lugar da Compra.
  validateSearch: z.object({ editar: z.boolean().optional().catch(undefined) }),
  loader: async ({ context, params }) => {
    try {
      await Promise.all([
        context.queryClient.ensureQueryData(compraQueryOptions(params.casaId, params.compraId)),
        context.queryClient.ensureQueryData(comodosQueryOptions(params.casaId)),
      ]);
    } catch (error) {
      if (!isCompraNaoEncontrada(error)) throw error;
      throw redirect(paraOsBens(params.casaId, compraAusente));
    }
  },
  component: function CompraRoute() {
    const { casaId, compraId } = Route.useParams();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { editar = false } = Route.useSearch();
    const { data: comodos } = useSuspenseQuery(comodosQueryOptions(casaId));
    const { data: compra } = useSuspenseQuery(compraQueryOptions(casaId, compraId));
    return <CompraPage casa={casa} compra={compra} comodos={comodos} editando={editar} />;
  },
});

import { createFileRoute, redirect } from "@tanstack/react-router";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

/** O início: abre na última Casa usada, ou leva quem ainda não tem Casa a criar a primeira. */
export const Route = createFileRoute("/_autenticado/")({
  beforeLoad: async ({ context }) => {
    const { casas, ultimaCasaId } = await context.queryClient.fetchQuery(casasQueryOptions);
    const casaId = ultimaCasaId ?? casas[0]?.id;
    if (!casaId) throw redirect({ to: "/casas/nova", replace: true });
    throw redirect({ to: "/casas/$casaId", params: { casaId }, replace: true });
  },
});

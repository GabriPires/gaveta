import { createFileRoute, redirect } from "@tanstack/react-router";
import { casaDeAbertura } from "@/modules/casas/casa-de-abertura";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

/** O início: abre na última Casa usada, ou leva quem ainda não tem Casa a criar a primeira. */
export const Route = createFileRoute("/_autenticado/")({
  beforeLoad: async ({ context }) => {
    const casa = casaDeAbertura(await context.queryClient.fetchQuery(casasQueryOptions));
    if (!casa) throw redirect({ to: "/casas/nova", replace: true });
    throw redirect({ to: "/casas/$casaId", params: { casaId: casa.id }, replace: true });
  },
});

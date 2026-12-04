import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { casaDeAbertura } from "@/modules/casas/casa-de-abertura";
import { CriarCasaPage } from "@/modules/casas/criar-casa-page";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

export const Route = createFileRoute("/_autenticado/casas/nova")({
  loader: ({ context }) => context.queryClient.ensureQueryData(casasQueryOptions),
  component: function NovaCasaRoute() {
    // Quem já tem Casa pode voltar para a última que usou.
    return <CriarCasaPage voltarPara={casaDeAbertura(useSuspenseQuery(casasQueryOptions).data)} />;
  },
});

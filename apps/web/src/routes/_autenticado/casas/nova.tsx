import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CriarCasaPage } from "@/modules/casas/criar-casa-page";
import { casasQueryOptions } from "@/modules/casas/hooks/use-casas";

export const Route = createFileRoute("/_autenticado/casas/nova")({
  loader: ({ context }) => context.queryClient.ensureQueryData(casasQueryOptions),
  component: function NovaCasaRoute() {
    const { casas, ultimaCasaId } = useSuspenseQuery(casasQueryOptions).data;
    // Quem já tem Casa pode voltar para a última que usou.
    const voltarPara = casas.find((casa) => casa.id === ultimaCasaId) ?? casas[0];
    return <CriarCasaPage voltarPara={voltarPara} />;
  },
});

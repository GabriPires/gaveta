import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { ConvitesPage } from "@/modules/casas/convites-page";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";
import { convitesQueryOptions } from "@/modules/casas/hooks/use-convites";

/** Os Convites da Casa. Só o Administrador convida: o Membro vai para o Painel. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/convites")({
  validateSearch: z.object({
    /** O Convite escolhido na lista. */
    convite: z.uuid().optional().catch(undefined),
    /** O formulário de convidar aberto. */
    convidar: z.boolean().optional().catch(undefined),
  }),
  loader: async ({ context, params }) => {
    // A rota da Casa cuida da Casa que não existe ou não é do Usuário.
    const casa = await context.queryClient
      .ensureQueryData(casaQueryOptions(params.casaId))
      .catch(() => null);
    if (!casa) return;
    if (casa.papel !== "administrador") {
      throw redirect({ to: "/casas/$casaId", params, replace: true });
    }
    await context.queryClient.ensureQueryData(convitesQueryOptions(params.casaId));
  },
  component: function ConvitesRoute() {
    const { casaId } = Route.useParams();
    const { convite, convidar } = Route.useSearch();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { data: convites } = useSuspenseQuery(convitesQueryOptions(casaId));
    return (
      <ConvitesPage
        casa={casa}
        convites={convites}
        conviteId={convite}
        convidando={convidar === true}
      />
    );
  },
});

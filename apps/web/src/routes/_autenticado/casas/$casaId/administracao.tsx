import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AdministracaoPage } from "@/modules/casas/administracao-page";
import { casaQueryOptions } from "@/modules/casas/hooks/use-casas";
import { convitesQueryOptions } from "@/modules/casas/hooks/use-convites";
import { membrosQueryOptions } from "@/modules/casas/hooks/use-membros";

/** A Casa e os Membros dela. O Membro vê a lista e pode sair; o resto é do Administrador. */
export const Route = createFileRoute("/_autenticado/casas/$casaId/administracao")({
  loader: async ({ context, params }) => {
    // A rota da Casa cuida da Casa que não existe ou não é do Usuário.
    const casa = await context.queryClient
      .ensureQueryData(casaQueryOptions(params.casaId))
      .catch(() => null);
    if (!casa) return;
    await Promise.all([
      context.queryClient.ensureQueryData(membrosQueryOptions(params.casaId)),
      casa.papel === "administrador" &&
        context.queryClient.ensureQueryData(convitesQueryOptions(params.casaId)),
    ]);
  },
  component: function AdministracaoRoute() {
    const { casaId } = Route.useParams();
    const { sessao } = Route.useRouteContext();
    const { data: casa } = useSuspenseQuery(casaQueryOptions(casaId));
    const { data: membros } = useSuspenseQuery(membrosQueryOptions(casaId));
    const { data: convites = [] } = useQuery({
      ...convitesQueryOptions(casaId),
      enabled: casa.papel === "administrador",
    });
    return (
      // A chave recomeça os formulários ao trocar de Casa.
      <AdministracaoPage
        key={casa.id}
        casa={casa}
        membros={membros}
        convites={convites}
        usuarioId={sessao.usuario.id}
      />
    );
  },
});

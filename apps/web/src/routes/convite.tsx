import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";
import { conviteDoLinkQueryOptions } from "@/modules/casas/hooks/use-link-do-convite";
import { LinkDoConvitePage } from "@/modules/casas/link-do-convite-page";

/** Onde o link do e-mail do Convite abre, com ou sem sessão. */
export const Route = createFileRoute("/convite")({
  validateSearch: z.object({ token: z.string().min(1).optional().catch(undefined) }),
  loaderDeps: ({ search }) => ({ token: search.token }),
  loader: async ({ context, deps }) => {
    if (!deps.token) return;
    await Promise.all([
      context.queryClient.ensureQueryData(conviteDoLinkQueryOptions(deps.token)),
      context.queryClient.ensureQueryData(sessaoQueryOptions),
    ]);
  },
  component: function ConviteRoute() {
    return <LinkDoConvitePage token={Route.useSearch().token} />;
  },
});

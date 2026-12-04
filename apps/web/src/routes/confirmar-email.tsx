import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ConfirmacaoPage } from "@/modules/acesso/confirmacao-page";

export const Route = createFileRoute("/confirmar-email")({
  validateSearch: z.object({ token: z.string().optional().catch(undefined) }),
  component: function ConfirmarEmailRoute() {
    return <ConfirmacaoPage token={Route.useSearch().token} />;
  },
});

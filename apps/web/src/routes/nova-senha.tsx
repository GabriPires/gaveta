import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { NovaSenhaPage } from "@/modules/acesso/nova-senha-page";

/** Onde o link do e-mail de "Esqueci a senha" abre. */
export const Route = createFileRoute("/nova-senha")({
  validateSearch: z.object({ token: z.string().optional().catch(undefined) }),
  component: function NovaSenhaRoute() {
    return <NovaSenhaPage token={Route.useSearch().token} />;
  },
});

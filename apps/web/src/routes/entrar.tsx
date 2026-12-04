import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { EntradaPage } from "@/modules/acesso/entrada-page";

export const Route = createFileRoute("/entrar")({
  validateSearch: z.object({
    // A tela que pediu a entrada. Só caminhos do próprio Gaveta, nunca outro site.
    redirect: z
      .string()
      .regex(/^\/(?![/\\])/)
      .optional()
      .catch(undefined),
  }),
  component: function EntrarRoute() {
    return <EntradaPage redirect={Route.useSearch().redirect} />;
  },
});

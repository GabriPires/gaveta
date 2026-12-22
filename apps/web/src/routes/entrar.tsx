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
    /** Quem chega aqui acabou de excluir o acesso. */
    acessoExcluido: z.boolean().optional().catch(undefined),
  }),
  component: function EntrarRoute() {
    const { redirect, acessoExcluido } = Route.useSearch();
    return <EntradaPage redirect={redirect} acessoExcluido={acessoExcluido} />;
  },
});

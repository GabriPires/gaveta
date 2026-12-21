import { createFileRoute } from "@tanstack/react-router";
import { EsqueciASenhaPage } from "@/modules/acesso/esqueci-a-senha-page";

export const Route = createFileRoute("/esqueci-a-senha")({
  component: EsqueciASenhaPage,
});

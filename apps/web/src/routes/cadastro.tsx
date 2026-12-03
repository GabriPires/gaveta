import { createFileRoute } from "@tanstack/react-router";
import { CadastroPage } from "@/modules/acesso/cadastro-page";

export const Route = createFileRoute("/cadastro")({
  component: CadastroPage,
});

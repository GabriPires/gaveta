import { createFileRoute } from "@tanstack/react-router";
import { SaudePage } from "@/modules/saude/saude-page";

export const Route = createFileRoute("/")({
  component: SaudePage,
});

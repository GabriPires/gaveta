// PROTÓTIPO (ticket #4): uma tela numa direção, em /prototipo/<tela>?variant=<direção>.
// Duas direções das telas principais, trocadas pelo ?variant= e pela barra flutuante.
import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { Alternador } from "../-prototipo/alternador";
import { componentes, type TelaId, telas } from "../-prototipo/catalogo";
import "../-prototipo/prototipo.css";

const busca = z.object({
  variant: z.enum(["carimbo", "etiqueta"]).catch("carimbo"),
  moldura: z.boolean().optional().catch(undefined),
});

export const Route = createFileRoute("/prototipo/$tela")({
  validateSearch: busca,
  beforeLoad: ({ params }) => {
    if (!telas.some((t) => t.id === params.tela)) throw notFound();
  },
  component: TelaDoPrototipo,
});

function TelaDoPrototipo() {
  const { tela } = Route.useParams();
  const { variant, moldura } = Route.useSearch();
  const Tela = componentes[variant][tela as TelaId];
  return (
    <>
      <Tela />
      {!moldura && <Alternador tela={tela as TelaId} direcao={variant} />}
    </>
  );
}

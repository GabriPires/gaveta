import { linkOptions } from "@tanstack/react-router";
import type { AvisoDeChegada } from "@/components/aviso-da-vista";
import { todosOsBens } from "@/modules/bens/busca-dos-bens";

/** Uma Compra que não existe mais dá lugar aos Bens da Casa, com o aviso do que houve. */
export const paraOsBens = (casaId: string, aviso: AvisoDeChegada) =>
  linkOptions({
    to: "/casas/$casaId/bens",
    params: { casaId },
    search: { comodo: todosOsBens },
    state: { aviso },
    replace: true,
  });

/** Para quem abria ou mudava uma Compra que outro Membro excluiu. */
export const compraAusente: AvisoDeChegada = {
  texto: "Esta Compra não está mais na Casa: foi excluída.",
  falha: true,
};

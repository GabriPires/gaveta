import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { AvisoDeChegada } from "@/components/aviso-da-vista";
import { compraQueryOptions } from "@/modules/compras/hooks/use-compras";
import { paraOsBens } from "@/modules/compras/saida-da-compra";

/**
 * Deixa para trás uma Compra que não existe mais: abre os Bens da Casa com o
 * aviso, e nada dela fica no cache.
 */
export function useSairDaCompra(casaId: string, compraId: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async (aviso: AvisoDeChegada) => {
    await navigate(paraOsBens(casaId, aviso));
    queryClient.removeQueries({ queryKey: compraQueryOptions(casaId, compraId).queryKey });
  };
}

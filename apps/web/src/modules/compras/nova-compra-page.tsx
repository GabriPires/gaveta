import type { Casa, Comodo } from "@gaveta/shared";
import { useNavigate } from "@tanstack/react-router";
import { FormularioDaCompra } from "@/modules/compras/components/formulario-da-compra";

/** O cadastro de uma Compra com os Bens dela. Depois de salva, a Compra abre. */
export function NovaCompraPage({
  casa,
  comodos,
  comodo,
}: {
  casa: Casa;
  comodos: Comodo[];
  /** O Cômodo em que a pessoa estava, onde cada Bem começa. */
  comodo?: string;
}) {
  const navigate = useNavigate();
  const daCasa = { casaId: casa.id };
  return (
    <FormularioDaCompra
      casa={casa}
      comodos={comodos}
      comodoInicial={comodos.find(({ id }) => id === comodo)?.id ?? null}
      cancelar={{ to: "/casas/$casaId/bens", params: daCasa, search: { comodo } }}
      onSalva={({ id }) =>
        navigate({
          to: "/casas/$casaId/compras/$compraId",
          params: { ...daCasa, compraId: id },
          state: { aviso: { texto: "Compra cadastrada." } },
          replace: true,
        })
      }
    />
  );
}

import type { Compra } from "@gaveta/shared";
import { useEffect, useRef } from "react";
import { motivoDaRecusa } from "@/api/client";
import { isBensPorConfirmar, isCompraNaoEncontrada } from "@/api/compras";
import { Button } from "@/components/ui/button";
import { mensagemDaFalha } from "@/lib/falhas";
import { useExcluirCompra } from "@/modules/compras/hooks/use-compras";

/**
 * A confirmação de excluir a Compra, com os Bens que saem da Casa junto. A API
 * só exclui os que a lista mostrou: se ela mudou, a pessoa confirma de novo.
 */
export function ExclusaoDaCompra({
  casaId,
  compra,
  onExcluida,
  onForaDaCasa,
  onCancelar,
}: {
  casaId: string;
  compra: Compra;
  onExcluida: () => void;
  /** A Compra foi excluída por outro caminho enquanto a tela estava aberta. */
  onForaDaCasa: () => void;
  onCancelar: () => void;
}) {
  const excluir = useExcluirCompra(casaId, compra.id);
  const painel = useRef<HTMLElement>(null);
  useEffect(() => painel.current?.focus(), []);
  const falha =
    excluir.isError && !isCompraNaoEncontrada(excluir.error)
      ? isBensPorConfirmar(excluir.error)
        ? "Os Bens desta Compra mudaram. Confira a lista e confirme de novo."
        : mensagemDaFalha(motivoDaRecusa(excluir.error), "excluir a Compra")
      : null;

  return (
    // O foco leva a tela até a lista, que no celular abriria atrás da barra inferior.
    <section
      ref={painel}
      tabIndex={-1}
      aria-label="Excluir a Compra"
      className="flex max-w-xl flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3 outline-none max-lg:scroll-mb-20"
    >
      <p className="text-[0.95rem]">
        Excluir a Compra em <strong className="font-[620]">{compra.loja}</strong> de vez? Não tem
        volta, e {compra.bens.length === 1 ? "este Bem sai" : "estes Bens saem"} da Casa com ela:
      </p>
      <ul
        aria-label="Bens excluídos com a Compra"
        className="flex list-disc flex-col gap-0.5 pl-5 text-[0.95rem] font-[620]"
      >
        {compra.bens.map((bem) => (
          <li key={bem.id} className="break-words">
            {bem.nome}
          </li>
        ))}
      </ul>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          disabled={excluir.isPending}
          onClick={() =>
            excluir.mutate(
              compra.bens.map(({ id }) => id),
              {
                onSuccess: onExcluida,
                onError: (error) => {
                  if (isCompraNaoEncontrada(error)) onForaDaCasa();
                },
              },
            )
          }
        >
          {excluir.isPending
            ? "Excluindo…"
            : `Excluir a Compra e ${compra.bens.length === 1 ? "o Bem" : `os ${compra.bens.length} Bens`}`}
        </Button>
        <Button variant="ghost" disabled={excluir.isPending} onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </section>
  );
}

import type { Casa, Membro } from "@gaveta/shared";
import { useState } from "react";
import { motivoDaRecusa } from "@/api/client";
import { isUltimoAdministrador } from "@/api/membros";
import { Button } from "@/components/ui/button";
import { mensagemDaFalha } from "@/lib/falhas";
import { useSairDaCasa } from "@/modules/casas/hooks/use-membros";

/**
 * Sair da Casa, depois de confirmar. O último Administrador lê o que precisa
 * fazer antes, em vez de um botão que seria recusado.
 */
export function SaidaDaCasa({
  casa,
  membros,
  usuarioId,
}: {
  casa: Casa;
  membros: Membro[];
  usuarioId: string;
}) {
  const sair = useSairDaCasa(casa.id);
  const [confirmando, setConfirmando] = useState(false);
  const outros = membros.filter((membro) => membro.usuarioId !== usuarioId);

  if (outros.length === 0) {
    return (
      <p className="text-[0.95rem]">
        Só você está nesta Casa. Para deixar de tê-la, exclua a Casa.
      </p>
    );
  }
  if (!outros.some((membro) => membro.papel === "administrador")) {
    return (
      <p className="text-[0.95rem]">
        Você é o único Administrador. Para sair, torne outro Membro Administrador antes.
      </p>
    );
  }
  if (!confirmando) {
    return (
      <Button
        variant="outline"
        className="h-10 max-lg:h-11"
        onClick={() => {
          sair.reset();
          setConfirmando(true);
        }}
      >
        Sair da Casa
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
      <p className="text-[0.95rem]">
        Você deixa de ver os registros da Casa. Para voltar, precisa de um novo Convite.
      </p>
      {sair.isError && !isUltimoAdministrador(sair.error) && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaFalha(motivoDaRecusa(sair.error), "sair da Casa")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="destructive" disabled={sair.isPending} onClick={() => sair.mutate()}>
          {sair.isPending ? "Saindo…" : `Sair de ${casa.nome}`}
        </Button>
        <Button variant="ghost" disabled={sair.isPending} onClick={() => setConfirmando(false)}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

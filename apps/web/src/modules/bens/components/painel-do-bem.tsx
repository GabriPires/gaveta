import type { Autoria, Bem } from "@gaveta/shared";
import { CopyIcon } from "lucide-react";
import { useState } from "react";
import { isBemNaoEncontrado } from "@/api/bens";
import { motivoDaRecusa } from "@/api/client";
import { Button } from "@/components/ui/button";
import { instanteDeQuemVe } from "@/lib/datas";
import { reais } from "@/lib/dinheiro";
import { mensagemDaFalha } from "@/modules/bens/falhas";
import { useExcluirBem } from "@/modules/bens/hooks/use-bens";

/** "Frigel FX-480", ou o que houver dos dois. */
export function marcaEModelo(bem: Pick<Bem, "marca" | "modelo">): string {
  return [bem.marca, bem.modelo].filter(Boolean).join(" ");
}

/** Quem cadastrou e, quando houve alteração, quem alterou por último. No relógio de quem vê. */
function frasesDaAutoria(autoria: Autoria): string[] {
  const frases = [
    `Cadastrado por ${autoria.criadoPor.nome} em ${instanteDeQuemVe(autoria.criadoEm)}.`,
  ];
  if (autoria.alteradoEm !== autoria.criadoEm) {
    frases.push(
      `Alterado por ${autoria.alteradoPor.nome} em ${instanteDeQuemVe(autoria.alteradoEm)}.`,
    );
  }
  return frases;
}

function NumeroDeSerie({ valor }: { valor: string }) {
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="tracking-[0.02em] break-all">{valor}</span>
      <button
        type="button"
        aria-label="Copiar o número de série"
        className="-my-1.5 flex size-8 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
        onClick={() => navigator.clipboard?.writeText(valor)}
      >
        <CopyIcon />
      </button>
    </span>
  );
}

/**
 * O Bem aberto: o nome, a autoria como meta embaixo dele e a identificação.
 * O aviso da última ação entra em cima, e as ações (editar, excluir) por `children`.
 */
export function PainelDoBem({
  bem,
  aviso,
  children,
}: {
  bem: Bem;
  aviso?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const identificacao: [string, React.ReactNode][] = [
    ["Cômodo", bem.comodo?.nome ?? "Sem Cômodo"],
    ["Marca e modelo", marcaEModelo(bem) || "—"],
    [
      "Número de série",
      bem.numeroDeSerie ? <NumeroDeSerie key="serie" valor={bem.numeroDeSerie} /> : "—",
    ],
    ["Valor", bem.valor === null ? "—" : reais(bem.valor)],
  ];
  return (
    <section aria-labelledby="titulo-do-bem" className="flex flex-col gap-6">
      {aviso}
      <div className="flex flex-col gap-1.5">
        <h2 id="titulo-do-bem" className="text-headline text-balance break-words">
          {bem.nome}
        </h2>
        <div className="flex flex-col text-meta text-muted-foreground">
          {frasesDaAutoria(bem.autoria).map((frase) => (
            <span key={frase}>{frase}</span>
          ))}
        </div>
      </div>
      <dl className="flex flex-col divide-y rounded-[0.2rem] bg-background ring-1 ring-border">
        {identificacao.map(([termo, valor]) => (
          <div key={termo} className="flex flex-col gap-0.5 px-4 py-2.5">
            <dt className="text-label text-muted-foreground">{termo}</dt>
            <dd className="text-[0.95rem]">{valor}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  );
}

/**
 * Editar e excluir o Bem aberto. A exclusão pede confirmação ali mesmo, porque
 * não tem volta.
 */
export function AcoesDoBem({
  casaId,
  bem,
  editar,
  onExcluido,
  onForaDaCasa,
}: {
  casaId: string;
  bem: Bem;
  /** O link de editar, que abre o formulário. */
  editar: React.ReactNode;
  onExcluido: () => void;
  /** O Bem foi excluído por outro caminho enquanto o painel estava aberto. */
  onForaDaCasa: () => void;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const excluir = useExcluirBem(casaId);
  const falha =
    excluir.isError && !isBemNaoEncontrado(excluir.error)
      ? mensagemDaFalha(motivoDaRecusa(excluir.error), "excluir o Bem")
      : null;

  return (
    <div className="flex flex-col gap-3">
      {confirmando ? (
        <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
          <p className="text-[0.95rem]">
            Excluir <strong className="font-[620]">{bem.nome}</strong> de vez? Não tem volta.
          </p>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              disabled={excluir.isPending}
              onClick={() =>
                excluir.mutate(bem.id, {
                  onSuccess: onExcluido,
                  onError: (error) => {
                    if (isBemNaoEncontrado(error)) onForaDaCasa();
                  },
                })
              }
            >
              {excluir.isPending ? "Excluindo…" : "Excluir de vez"}
            </Button>
            <Button
              variant="ghost"
              disabled={excluir.isPending}
              onClick={() => setConfirmando(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          {editar}
          <Button
            variant="ghost"
            size="lg"
            className="h-10 text-destructive max-lg:h-11"
            onClick={() => setConfirmando(true)}
          >
            Excluir
          </Button>
        </div>
      )}
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
    </div>
  );
}

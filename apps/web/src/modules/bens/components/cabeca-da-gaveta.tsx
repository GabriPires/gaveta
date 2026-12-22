import { type Comodo, nomeDoComodoSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { EllipsisIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { isComodoNaoEncontrado, isComodoRepetido } from "@/api/comodos";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { frasesDaAutoria } from "@/lib/autoria";
import { mensagemDaFalha } from "@/lib/falhas";
import { quantosBens } from "@/modules/bens/busca-dos-bens";
import { nomeRepetido } from "@/modules/bens/components/novo-comodo";
import { useRemoverComodo, useRenomearComodo } from "@/modules/bens/hooks/use-comodos";

interface AcoesDoComodo {
  onRenomeado: (comodo: Comodo) => void;
  onRemovido: () => void;
  /** O Cômodo foi removido por outro caminho enquanto a tela estava aberta. */
  onForaDaCasa: () => void;
}

function RenomearComodo({
  casaId,
  comodo,
  onRenomeado,
  onForaDaCasa,
  onCancelar,
}: { casaId: string; comodo: Comodo; onCancelar: () => void } & Omit<AcoesDoComodo, "onRemovido">) {
  const renomear = useRenomearComodo(casaId, comodo.id);
  const form = useForm({
    resolver: zodResolver(nomeDoComodoSchema),
    defaultValues: { nome: comodo.nome },
  });
  const { errors } = form.formState;
  const recusado = (error: Error) => isComodoRepetido(error) || isComodoNaoEncontrado(error);
  const falha =
    renomear.isError && !recusado(renomear.error)
      ? mensagemDaFalha(motivoDaRecusa(renomear.error), "renomear o Cômodo")
      : null;

  const onSubmit = form.handleSubmit((novo) =>
    renomear.mutate(novo, {
      onSuccess: onRenomeado,
      onError: (error) => {
        if (isComodoNaoEncontrado(error)) onForaDaCasa();
        if (isComodoRepetido(error)) form.setError("nome", { message: nomeRepetido });
      },
    }),
  );

  return (
    <form className="flex flex-1 flex-col gap-2" onSubmit={onSubmit} noValidate>
      <Field data-invalid={errors.nome ? true : undefined}>
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label="Novo nome do Cômodo"
            autoComplete="off"
            autoFocus
            className="h-10 min-w-0 flex-1 text-[1.1rem] font-[650]"
            aria-invalid={errors.nome ? true : undefined}
            {...form.register("nome")}
          />
          <Button type="submit" className="h-10" disabled={renomear.isPending}>
            {renomear.isPending ? "Salvando…" : "Salvar"}
          </Button>
          <Button type="button" variant="ghost" className="h-10" onClick={onCancelar}>
            Cancelar
          </Button>
        </div>
        <FieldError errors={[errors.nome]} />
      </Field>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
    </form>
  );
}

function RemoverComodo({
  casaId,
  comodo,
  quantos,
  onRemovido,
  onForaDaCasa,
  onCancelar,
}: {
  casaId: string;
  comodo: Comodo;
  quantos: number;
  onCancelar: () => void;
} & Omit<AcoesDoComodo, "onRenomeado">) {
  const remover = useRemoverComodo(casaId, comodo.id);
  const falha =
    remover.isError && !isComodoNaoEncontrado(remover.error)
      ? mensagemDaFalha(motivoDaRecusa(remover.error), "remover o Cômodo")
      : null;
  return (
    <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
      <p className="text-[0.95rem]">
        Remover <strong className="font-[620]">{comodo.nome}</strong>?{" "}
        {quantos === 0
          ? "Não tem nenhum Bem nele."
          : `${quantos === 1 ? "O Bem dele vai" : `Os ${quantos} Bens dele vão`} para Sem Cômodo e continuam na Casa.`}
      </p>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          variant="destructive"
          disabled={remover.isPending}
          onClick={() =>
            remover.mutate(undefined, {
              onSuccess: onRemovido,
              onError: (error) => {
                if (isComodoNaoEncontrado(error)) onForaDaCasa();
              },
            })
          }
        >
          {remover.isPending ? "Removendo…" : "Remover de vez"}
        </Button>
        <Button variant="ghost" disabled={remover.isPending} onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

/**
 * O título da gaveta aberta, com quantos Bens ela guarda e o Novo Bem. Quando a
 * gaveta é de um Cômodo, mostra quem o criou e quem o alterou por último, e o
 * menu dele renomeia ali mesmo e remove depois de confirmar.
 */
export function CabecaDaGaveta({
  casaId,
  nome,
  quantos,
  comodo,
  novoBem,
  ...acoes
}: {
  casaId: string;
  nome: string;
  quantos: number;
  comodo?: Comodo;
  /** O link do Novo Bem, que abre o formulário com o Cômodo já escolhido. */
  novoBem: React.ReactNode;
} & AcoesDoComodo) {
  const [modo, setModo] = useState<"ver" | "renomear" | "remover">("ver");
  const ver = () => setModo("ver");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        {comodo && modo === "renomear" ? (
          <RenomearComodo
            casaId={casaId}
            comodo={comodo}
            onCancelar={ver}
            onForaDaCasa={acoes.onForaDaCasa}
            onRenomeado={(renomeado) => {
              ver();
              acoes.onRenomeado(renomeado);
            }}
          />
        ) : (
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-display break-words max-lg:sr-only">{nome}</h1>
            <div className="flex flex-col text-meta text-muted-foreground">
              <span>{quantosBens(quantos)}</span>
              {comodo &&
                frasesDaAutoria(comodo.autoria, "Criado").map((frase) => (
                  <span key={frase}>{frase}</span>
                ))}
            </div>
          </div>
        )}
        {modo !== "renomear" && (
          <div className="flex shrink-0 items-center gap-1">
            {novoBem}
            {comodo && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Ações de ${comodo.nome}`}
                  className="flex size-10 items-center justify-center rounded-lg outline-none hover:bg-muted pointer-coarse:size-touch-target focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5"
                >
                  <EllipsisIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuItem className="min-h-10" onClick={() => setModo("renomear")}>
                      Renomear
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      className="min-h-10"
                      onClick={() => setModo("remover")}
                    >
                      Remover
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>
      {comodo && modo === "remover" && (
        <RemoverComodo
          casaId={casaId}
          comodo={comodo}
          quantos={quantos}
          onCancelar={ver}
          onRemovido={acoes.onRemovido}
          onForaDaCasa={acoes.onForaDaCasa}
        />
      )}
    </div>
  );
}

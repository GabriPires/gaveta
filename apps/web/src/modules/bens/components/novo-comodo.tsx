import { type Comodo, nomeDoComodoSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { isComodoRepetido } from "@/api/comodos";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { mensagemDaFalha } from "@/modules/bens/falhas";
import { useCriarComodo } from "@/modules/bens/hooks/use-comodos";

export const nomeRepetido = "A Casa já tem um Cômodo com este nome.";

function FormularioDoComodo({
  casaId,
  onCriado,
  onCancelar,
}: {
  casaId: string;
  onCriado: (comodo: Comodo) => void;
  onCancelar: () => void;
}) {
  const criar = useCriarComodo(casaId);
  const form = useForm({
    resolver: zodResolver(nomeDoComodoSchema),
    defaultValues: { nome: "" },
  });
  const { errors } = form.formState;
  const falha =
    criar.isError && !isComodoRepetido(criar.error)
      ? mensagemDaFalha(motivoDaRecusa(criar.error), "criar o Cômodo")
      : null;

  const onSubmit = form.handleSubmit((novo) =>
    criar.mutate(novo, {
      onSuccess: onCriado,
      onError: (error) => {
        if (isComodoRepetido(error)) form.setError("nome", { message: nomeRepetido });
      },
    }),
  );

  return (
    <form className="flex flex-col gap-2" onSubmit={onSubmit} noValidate>
      <Field data-invalid={errors.nome ? true : undefined}>
        <Input
          aria-label="Nome do Cômodo"
          placeholder="Varanda"
          autoComplete="off"
          autoFocus
          className="h-10"
          aria-invalid={errors.nome ? true : undefined}
          {...form.register("nome")}
        />
        <FieldError errors={[errors.nome]} />
      </Field>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" className="h-10 flex-1" disabled={criar.isPending}>
          {criar.isPending ? "Criando…" : "Criar"}
        </Button>
        <Button type="button" variant="ghost" className="h-10" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

/** Cria um Cômodo ali mesmo, embaixo da lista: o botão abre o campo do nome. */
export function NovoComodo({
  casaId,
  onCriado,
}: {
  casaId: string;
  onCriado: (comodo: Comodo) => void;
}) {
  const [aberto, setAberto] = useState(false);
  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="flex h-11 w-full items-center gap-2 rounded-[0.2rem] border border-dashed border-input px-3 text-[0.9rem] font-[560] text-muted-foreground outline-none hover:border-primary hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <PlusIcon className="size-4" />
        Novo Cômodo
      </button>
    );
  }
  return (
    <FormularioDoComodo
      casaId={casaId}
      onCancelar={() => setAberto(false)}
      onCriado={(comodo) => {
        setAberto(false);
        onCriado(comodo);
      }}
    />
  );
}

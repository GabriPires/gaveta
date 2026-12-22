import type { Bem, Comodo } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { isBemNaoEncontrado } from "@/api/bens";
import { motivoDaRecusa } from "@/api/client";
import { isComodoNaoEncontrado } from "@/api/comodos";
import { rodapeDoCelular } from "@/components/celular";
import { SelectDoComodo } from "@/components/select-do-comodo";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { mensagemDaFalha } from "@/lib/falhas";
import { camposDoBem, camposDoBemSchema, comodoAusente } from "@/modules/bens/campos-do-bem";
import { useCadastrarBem, useEditarBem } from "@/modules/bens/hooks/use-bens";
import { useAtualizarComodos } from "@/modules/bens/hooks/use-comodos";

type CampoDeTexto = "nome" | "marca" | "modelo" | "numeroDeSerie" | "valor";

/**
 * Cadastra um Bem sem Compra ou, com `bem`, edita o Bem. Só o nome é
 * obrigatório. O título e o fechar entram por `cabecalho`.
 */
export function FormularioDoBem({
  casaId,
  comodos,
  bem,
  comodoInicial,
  cabecalho,
  onSalvo,
  onForaDaCasa,
}: {
  casaId: string;
  comodos: Comodo[];
  /** O Bem editado. Sem ele, o formulário cadastra. */
  bem?: Bem;
  /** O Cômodo já escolhido num Bem novo: o da gaveta aberta. */
  comodoInicial: string | null;
  cabecalho: React.ReactNode;
  onSalvo: (bem: Bem) => void;
  /** O Bem editado foi excluído por outro caminho enquanto o formulário estava aberto. */
  onForaDaCasa: () => void;
}) {
  const atualizarComodos = useAtualizarComodos(casaId);
  const cadastrar = useCadastrarBem(casaId);
  const editar = useEditarBem(casaId, bem?.id ?? "");
  const salvar = bem ? editar : cadastrar;
  const form = useForm({
    resolver: zodResolver(camposDoBemSchema),
    defaultValues: camposDoBem(bem, comodoInicial),
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((dados) =>
    salvar.mutate(dados, {
      onSuccess: onSalvo,
      onError: (error) => {
        if (bem && isBemNaoEncontrado(error)) return onForaDaCasa();
        if (isComodoNaoEncontrado(error)) {
          form.setValue("comodoId", "");
          form.setError("comodoId", { message: comodoAusente });
          void atualizarComodos();
        }
      },
    }),
  );
  const falha =
    salvar.isError && !isComodoNaoEncontrado(salvar.error) && !isBemNaoEncontrado(salvar.error)
      ? mensagemDaFalha(motivoDaRecusa(salvar.error), bem ? "salvar o Bem" : "cadastrar o Bem")
      : null;

  const campo = (nome: CampoDeTexto, rotulo: string, props?: React.ComponentProps<"input">) => (
    <Field data-invalid={errors[nome] ? true : undefined}>
      <FieldLabel htmlFor={`bem-${nome}`}>{rotulo}</FieldLabel>
      <Input
        id={`bem-${nome}`}
        className="h-10"
        aria-invalid={errors[nome] ? true : undefined}
        {...props}
        {...form.register(nome)}
      />
      <FieldError errors={[errors[nome]]} />
    </Field>
  );

  return (
    <form
      aria-labelledby="titulo-do-formulario"
      className="flex flex-col gap-5 max-lg:pb-20"
      onSubmit={onSubmit}
      noValidate
    >
      {cabecalho}
      <FieldGroup className="gap-5">
        {campo("nome", "Nome", { placeholder: "Geladeira, sofá, notebook…", autoComplete: "off" })}
        {campo("marca", "Marca", { autoComplete: "off" })}
        {campo("modelo", "Modelo", { autoComplete: "off" })}
        {campo("numeroDeSerie", "Número de série", { autoComplete: "off" })}
        {campo("valor", "Valor (R$)", {
          inputMode: "decimal",
          placeholder: "0,00",
          autoComplete: "off",
          className: "h-10 text-right tabular-nums",
        })}
        <Field data-invalid={errors.comodoId ? true : undefined}>
          <FieldLabel htmlFor="bem-comodoId">Cômodo</FieldLabel>
          <SelectDoComodo
            id="bem-comodoId"
            comodos={comodos}
            aria-invalid={errors.comodoId ? true : undefined}
            {...form.register("comodoId")}
          />
          <FieldError errors={[errors.comodoId]} />
        </Field>
      </FieldGroup>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {falha}
        </p>
      )}
      <div className={rodapeDoCelular}>
        <Button
          type="submit"
          size="lg"
          className="h-10 w-full max-lg:h-11"
          disabled={salvar.isPending}
        >
          {salvar.isPending ? "Salvando…" : bem ? "Salvar alterações" : "Cadastrar Bem"}
        </Button>
      </div>
    </form>
  );
}

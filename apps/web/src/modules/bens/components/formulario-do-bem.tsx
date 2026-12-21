import { type Bem, type Comodo, centavosSchema, dadosDoBemSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { isBemNaoEncontrado } from "@/api/bens";
import { motivoDaRecusa } from "@/api/client";
import { isComodoNaoEncontrado } from "@/api/comodos";
import { rodapeDoCelular } from "@/components/celular";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { centavosDoTexto, reaisNoCampo } from "@/lib/dinheiro";
import { mensagemDaFalha } from "@/modules/bens/falhas";
import { useCadastrarBem, useEditarBem } from "@/modules/bens/hooks/use-bens";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";

/**
 * Os campos do formulário são texto: o Cômodo vazio é "Sem Cômodo", e o valor é
 * digitado em reais. O resto da validação é a do contrato.
 */
const formularioDoBemSchema = dadosDoBemSchema.extend({
  comodoId: z
    .string()
    .transform((id) => id || null)
    .pipe(z.uuid().nullable()),
  valor: z
    .string()
    .transform((texto, contexto) => {
      const centavos = centavosDoTexto(texto);
      if (centavos !== undefined) return centavos;
      contexto.addIssue({ code: "custom", message: "Informe o valor em reais, como 1.299,90." });
      return z.NEVER;
    })
    .pipe(centavosSchema.nullable()),
});

type CampoDeTexto = "nome" | "marca" | "modelo" | "numeroDeSerie" | "valor";

const comodoAusente = "O Cômodo escolhido não existe mais nesta Casa. Escolha outro.";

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
  const queryClient = useQueryClient();
  const cadastrar = useCadastrarBem(casaId);
  const editar = useEditarBem(casaId, bem?.id ?? "");
  const salvar = bem ? editar : cadastrar;
  const form = useForm({
    resolver: zodResolver(formularioDoBemSchema),
    defaultValues: {
      nome: bem?.nome ?? "",
      marca: bem?.marca ?? "",
      modelo: bem?.modelo ?? "",
      numeroDeSerie: bem?.numeroDeSerie ?? "",
      comodoId: bem ? (bem.comodo?.id ?? "") : (comodoInicial ?? ""),
      valor: bem?.valor == null ? "" : reaisNoCampo(bem.valor),
    },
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
          void queryClient.invalidateQueries({ queryKey: comodosQueryOptions(casaId).queryKey });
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
          <NativeSelect
            id="bem-comodoId"
            className="w-full [&_select]:h-10"
            aria-invalid={errors.comodoId ? true : undefined}
            {...form.register("comodoId")}
          >
            <NativeSelectOption value="">Sem Cômodo</NativeSelectOption>
            {comodos.map((comodo) => (
              <NativeSelectOption key={comodo.id} value={comodo.id}>
                {comodo.nome}
              </NativeSelectOption>
            ))}
          </NativeSelect>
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

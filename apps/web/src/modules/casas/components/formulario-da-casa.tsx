import { type Casa, type DadosDaCasa, dadosDaCasaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { AvisoDaVista } from "@/components/aviso-da-vista";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { mensagemDaFalha } from "@/lib/falhas";
import { gruposDeFusos, horaNoFuso } from "@/lib/fusos";
import { useEditarCasa } from "@/modules/casas/hooks/use-administrar-casa";

/** O formulário do Administrador para o nome e o fuso da Casa (ADR 0013). */
export function FormularioDaCasa({ casa }: { casa: Casa }) {
  const editar = useEditarCasa(casa.id);
  const form = useForm({
    resolver: zodResolver(dadosDaCasaSchema),
    defaultValues: { nome: casa.nome, fuso: casa.fuso },
  });
  const { errors } = form.formState;
  const fuso = useWatch({ control: form.control, name: "fuso" });
  const grupos = useMemo(() => gruposDeFusos(casa.fuso), [casa.fuso]);

  const onSubmit = form.handleSubmit((dados: DadosDaCasa) =>
    editar.mutate(dados, {
      onSuccess: ({ nome, fuso }) => form.reset({ nome, fuso }),
    }),
  );

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={errors.nome ? true : undefined}>
          <FieldLabel htmlFor="casa-nome">Nome</FieldLabel>
          <Input
            id="casa-nome"
            autoComplete="off"
            className="h-10"
            aria-invalid={errors.nome ? true : undefined}
            {...form.register("nome")}
          />
          <FieldError errors={[errors.nome]} />
        </Field>
        <Field data-invalid={errors.fuso ? true : undefined}>
          <FieldLabel htmlFor="casa-fuso">Fuso horário</FieldLabel>
          <NativeSelect
            id="casa-fuso"
            className="w-full [&_select]:h-10"
            aria-invalid={errors.fuso ? true : undefined}
            {...form.register("fuso")}
          >
            {grupos.map((grupo) => (
              <NativeSelectOptGroup key={grupo.nome} label={grupo.nome}>
                {grupo.fusos.map(({ id, nome }) => (
                  <NativeSelectOption key={id} value={id}>
                    {nome}
                  </NativeSelectOption>
                ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
          {errors.fuso ? (
            <FieldError errors={[errors.fuso]} />
          ) : (
            <FieldDescription>
              Agora são {horaNoFuso(fuso)} em {fuso}. O fuso define o “hoje” dos prazos da Casa.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
      {editar.isError && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaFalha(motivoDaRecusa(editar.error), "salvar as alterações")}
        </p>
      )}
      {editar.isSuccess && !form.formState.isDirty && (
        <AvisoDaVista aviso={{ chave: "dados", texto: "Alterações salvas." }} />
      )}
      <Button
        type="submit"
        size="lg"
        className="h-10 self-start max-lg:h-11 max-lg:w-full"
        disabled={editar.isPending}
      >
        {editar.isPending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}

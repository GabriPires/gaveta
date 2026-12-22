import { type Casa, codigosDasCasas, exclusaoDaCasaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { mensagemDaFalha } from "@/lib/falhas";
import { useExcluirCasa } from "@/modules/casas/hooks/use-administrar-casa";

function mensagemDaRecusa(motivo: string): string {
  return motivo === codigosDasCasas.nomeNaoConfere
    ? "A Casa mudou de nome. Digite o nome atual."
    : mensagemDaFalha(motivo, "excluir a Casa");
}

function Confirmacao({ casa, onCancelar }: { casa: Casa; onCancelar: () => void }) {
  const excluir = useExcluirCasa(casa.id);
  const form = useForm({
    resolver: zodResolver(exclusaoDaCasaSchema),
    defaultValues: { nome: "" },
  });
  const digitado = useWatch({ control: form.control, name: "nome" });

  return (
    <form
      className="flex flex-col gap-4 rounded-[0.2rem] bg-muted px-4 py-3"
      onSubmit={form.handleSubmit((pedido) => excluir.mutate(pedido))}
      noValidate
    >
      <p className="text-[0.95rem]">
        A Casa e todos os registros dela são apagados para todos os Membros. Não tem volta.
      </p>
      <Field>
        <FieldLabel htmlFor="exclusao-nome">
          <span>
            Digite <strong className="font-[680]">{casa.nome}</strong> para confirmar
          </span>
        </FieldLabel>
        <Input
          id="exclusao-nome"
          autoComplete="off"
          autoFocus
          className="h-10"
          {...form.register("nome")}
        />
      </Field>
      {excluir.isError && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaRecusa(motivoDaRecusa(excluir.error))}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="destructive"
          className="h-10 max-lg:h-11"
          disabled={excluir.isPending || digitado.trim() !== casa.nome}
        >
          {excluir.isPending ? "Excluindo…" : "Excluir a Casa"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-10 max-lg:h-11"
          disabled={excluir.isPending}
          onClick={onCancelar}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}

/** Excluir a Casa: o Administrador digita o nome dela para confirmar. */
export function ExclusaoDaCasa({ casa }: { casa: Casa }) {
  const [confirmando, setConfirmando] = useState(false);
  return confirmando ? (
    <Confirmacao casa={casa} onCancelar={() => setConfirmando(false)} />
  ) : (
    <Button
      variant="outline"
      className="h-10 text-destructive max-lg:h-11"
      onClick={() => setConfirmando(true)}
    >
      Excluir a Casa
    </Button>
  );
}

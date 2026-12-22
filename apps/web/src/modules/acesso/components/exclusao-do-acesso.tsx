import {
  codigosDoAcesso,
  codigosDosMembros,
  exclusaoDoAcessoSchema,
  type RespostaExclusaoDoAcesso,
} from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { mensagemDaFalha } from "@/lib/falhas";
import {
  exclusaoDoAcessoQueryOptions,
  useExcluirAcesso,
} from "@/modules/acesso/hooks/use-excluir-acesso";
import { mensagemDaRecusa } from "@/modules/acesso/recusa-da-senha";

type SaidaDaCasa = RespostaExclusaoDoAcesso["casas"][number];

/** As recusas de quem conferiu uma lista de Casas que já não é a de agora. */
const recusasPorCasas: string[] = [
  codigosDosMembros.ultimoAdministrador,
  codigosDoAcesso.casasPorConfirmar,
];

/** Uma Casa em que a pessoa está sozinha: vai embora junto com o acesso, se ela marcar. */
function CasaExcluidaJunto({
  casa,
  confirmada,
  onConfirmar,
}: {
  casa: SaidaDaCasa;
  confirmada: boolean;
  onConfirmar: (confirmada: boolean) => void;
}) {
  const id = useId();
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox do Base UI é o controle do rótulo.
    <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
      <Checkbox
        aria-labelledby={`${id}-nome`}
        aria-describedby={`${id}-efeito`}
        className="mt-1"
        checked={confirmada}
        onCheckedChange={onConfirmar}
      />
      <span className="flex min-w-0 flex-col">
        <span id={`${id}-nome`} className="font-[620] break-words">
          Excluir também {casa.nome}
        </span>
        <span id={`${id}-efeito`} className="text-meta text-muted-foreground">
          Só você está nela. A Casa e todos os registros são apagados.
        </span>
      </span>
    </label>
  );
}

function CasaQueContinua({ casa }: { casa: SaidaDaCasa }) {
  return (
    <div className="flex flex-col items-start py-3.5 pr-4 pl-11">
      <span className="max-w-full font-[620] break-words">{casa.nome}</span>
      {casa.situacao === "livre" ? (
        <span className="text-meta text-muted-foreground">Continua com os outros Membros.</span>
      ) : (
        <>
          <span className="text-meta text-muted-foreground">
            Você é o único Administrador: torne outro Membro Administrador antes.
          </span>
          <Link
            to="/casas/$casaId/administracao"
            params={{ casaId: casa.id }}
            className={cn(
              buttonVariants({ variant: "link" }),
              "h-auto max-w-full px-0 py-1 text-left whitespace-normal pointer-coarse:min-h-touch-target",
            )}
          >
            Abrir os Membros de {casa.nome}
          </Link>
        </>
      )}
    </div>
  );
}

function Conferencia({ casas, onCancelar }: { casas: SaidaDaCasa[]; onCancelar: () => void }) {
  const excluir = useExcluirAcesso();
  const form = useForm({
    resolver: zodResolver(exclusaoDoAcessoSchema),
    defaultValues: { senha: "", casasConfirmadas: [] as string[] },
  });
  const { errors } = form.formState;
  const confirmadas = useWatch({ control: form.control, name: "casasConfirmadas" });
  const pronta = casas.every(
    ({ id, situacao }) =>
      situacao === "livre" || (situacao === "sozinho" && confirmadas.includes(id)),
  );
  const motivo = excluir.isError ? motivoDaRecusa(excluir.error) : undefined;

  const onSubmit = form.handleSubmit((pedido) =>
    excluir.mutate(pedido, {
      onError: (error) => {
        if (motivoDaRecusa(error) === "INVALID_PASSWORD") {
          form.setError("senha", { message: "A senha não confere." }, { shouldFocus: true });
        }
      },
    }),
  );

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
      {casas.length > 0 && (
        <Controller
          control={form.control}
          name="casasConfirmadas"
          render={({ field }) => (
            <ul
              aria-label="O que acontece com as suas Casas"
              className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border"
            >
              {casas.map((casa) => (
                <li key={casa.id} className="border-b last:border-0">
                  {casa.situacao === "sozinho" ? (
                    <CasaExcluidaJunto
                      casa={casa}
                      confirmada={field.value.includes(casa.id)}
                      onConfirmar={(confirmada) =>
                        field.onChange(
                          confirmada
                            ? [...field.value, casa.id]
                            : field.value.filter((id) => id !== casa.id),
                        )
                      }
                    />
                  ) : (
                    <CasaQueContinua casa={casa} />
                  )}
                </li>
              ))}
            </ul>
          )}
        />
      )}
      <Field data-invalid={errors.senha ? true : undefined}>
        <FieldLabel htmlFor="exclusao-senha">A sua senha</FieldLabel>
        <Input
          id="exclusao-senha"
          type="password"
          autoComplete="current-password"
          className="h-10"
          aria-invalid={errors.senha ? true : undefined}
          {...form.register("senha")}
        />
        <FieldError errors={[errors.senha]} />
      </Field>
      {motivo && motivo !== "INVALID_PASSWORD" && (
        <p role="alert" className="text-meta text-destructive">
          {recusasPorCasas.includes(motivo)
            ? "As suas Casas mudaram. Confira a lista de novo."
            : mensagemDaRecusa(motivo, "excluir o acesso")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="destructive"
          className="h-10 max-lg:h-11"
          disabled={!pronta || excluir.isPending}
        >
          {excluir.isPending ? "Excluindo…" : "Excluir o meu acesso"}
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

function CasasDaExclusao({ onCancelar }: { onCancelar: () => void }) {
  const { data, error, refetch } = useQuery(exclusaoDoAcessoQueryOptions);
  if (data) return <Conferencia casas={data.casas} onCancelar={onCancelar} />;
  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaFalha(motivoDaRecusa(error), "ver as suas Casas")}
        </p>
        <Button variant="outline" onClick={() => refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="text-meta text-muted-foreground">
      Vendo as suas Casas…
    </p>
  );
}

/**
 * Excluir o próprio acesso (a conferência da variante C do ticket #9): o que
 * acontece com cada Casa, uma a uma. As que ficariam vazias só vão embora
 * marcadas, e a que ficaria sem Administrador leva aos Membros dela.
 */
export function ExclusaoDoAcesso() {
  const [conferindo, setConferindo] = useState(false);
  return conferindo ? (
    <CasasDaExclusao onCancelar={() => setConferindo(false)} />
  ) : (
    <Button
      variant="outline"
      className="h-10 text-destructive max-lg:h-11"
      onClick={() => setConferindo(true)}
    >
      Excluir o acesso
    </Button>
  );
}

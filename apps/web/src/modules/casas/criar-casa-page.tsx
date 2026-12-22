import { type CasaDaLista, type NovaCasa, novaCasaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ExclusaoDoAcesso } from "@/modules/acesso/components/exclusao-do-acesso";
import { useSair } from "@/modules/acesso/hooks/use-sair";
import { useCriarCasa } from "@/modules/casas/hooks/use-criar-casa";

function mensagemDaRecusa(motivo: string): string {
  return motivo === "SEM_CONEXAO"
    ? "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo."
    : "Não foi possível criar a Casa. Tente de novo.";
}

/**
 * Criar uma Casa, no Envelope aberto (a variante A do ticket #7). Quem ainda
 * não tem Casa chega aqui para criar a primeira, e também sai ou exclui o acesso
 * por aqui, porque as Preferências ficam dentro de uma Casa; quem já tem pode
 * voltar.
 */
export function CriarCasaPage({ voltarPara }: { voltarPara?: CasaDaLista }) {
  const navigate = useNavigate();
  const criar = useCriarCasa();
  const sair = useSair();
  const form = useForm({ resolver: zodResolver(novaCasaSchema), defaultValues: { nome: "" } });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((nova: NovaCasa) =>
    criar.mutate(nova, {
      onSuccess: (casa) => navigate({ to: "/casas/$casaId", params: { casaId: casa.id } }),
    }),
  );

  return (
    <EnvelopeAberto>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-1">
          <TituloDoEnvelope>{voltarPara ? "Nova Casa" : "Crie a sua Casa"}</TituloDoEnvelope>
          <p className="text-meta text-muted-foreground">
            A Casa reúne os Bens, as Compras e as Contas de um imóvel. Você vira o Administrador
            dela e, depois, convida quem mora com você.
          </p>
        </div>
        <FieldGroup>
          <Field data-invalid={errors.nome ? true : undefined}>
            <FieldLabel htmlFor="casa-nome">Nome da Casa</FieldLabel>
            <Input
              id="casa-nome"
              autoComplete="off"
              className="h-10"
              aria-invalid={errors.nome ? true : undefined}
              {...form.register("nome")}
            />
            {errors.nome ? (
              <FieldError errors={[errors.nome]} />
            ) : (
              <FieldDescription>Como vocês chamam o imóvel, como “Casa da Praia”.</FieldDescription>
            )}
          </Field>
        </FieldGroup>
        {criar.isError && (
          <p role="alert" className="text-meta text-destructive">
            {mensagemDaRecusa(motivoDaRecusa(criar.error))}
          </p>
        )}
        <Button type="submit" size="lg" className="h-10 w-full" disabled={criar.isPending}>
          {criar.isPending ? "Criando…" : "Criar Casa"}
        </Button>
        {voltarPara ? (
          <p className="text-meta">
            <Link to="/casas/$casaId" params={{ casaId: voltarPara.id }} className={linkDoEnvelope}>
              Voltar para {voltarPara.nome}
            </Link>
          </p>
        ) : (
          <p className="text-meta text-muted-foreground">
            Alguém convidou você para uma Casa? Abra o link do Convite no seu e-mail.{" "}
            <button
              type="button"
              className={linkDoEnvelope}
              disabled={sair.isPending}
              onClick={() => sair.mutate()}
            >
              Sair
            </button>
          </p>
        )}
      </form>
      {/* Quem está numa Casa exclui o acesso pelas Preferências, que ficam dentro dela. */}
      {!voltarPara && (
        <section
          aria-labelledby="titulo-exclusao"
          className="mt-8 flex flex-col gap-4 border-t pt-6"
        >
          <div className="flex flex-col gap-1.5">
            <h2 id="titulo-exclusao" className="text-title">
              Excluir o acesso
            </h2>
            <p className="text-meta text-muted-foreground">
              O seu e-mail e a sua senha são apagados. Os registros que você criou continuam nas
              Casas de que você saiu, com o seu nome.
            </p>
          </div>
          <div>
            <ExclusaoDoAcesso />
          </div>
        </section>
      )}
    </EnvelopeAberto>
  );
}

import { type Entrada, entradaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useEntrar } from "@/modules/acesso/hooks/use-entrar";

function mensagemDaRecusa(motivo: string): string {
  switch (motivo) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "E-mail ou senha incorretos.";
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas de entrar. Espere alguns minutos e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    default:
      return "Não foi possível entrar. Tente de novo.";
  }
}

export function EntradaPage({
  redirect,
  acessoExcluido,
}: {
  redirect?: string;
  /** Quem chega aqui acabou de excluir o acesso. */
  acessoExcluido?: boolean;
}) {
  const navigate = useNavigate();
  const entrar = useEntrar();
  const form = useForm({
    resolver: zodResolver(entradaSchema),
    defaultValues: { email: "", senha: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((entrada: Entrada) =>
    entrar.mutate(entrada, { onSuccess: () => navigate({ href: redirect ?? "/" }) }),
  );

  const motivo = entrar.isError ? motivoDaRecusa(entrar.error) : undefined;

  return (
    <EnvelopeAberto>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <TituloDoEnvelope>Entrar</TituloDoEnvelope>
        {acessoExcluido && !entrar.isError && (
          <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
            O seu acesso foi excluído.
          </p>
        )}
        <FieldGroup>
          <Field data-invalid={errors.email ? true : undefined}>
            <FieldLabel htmlFor="entrada-email">E-mail</FieldLabel>
            <Input
              id="entrada-email"
              type="email"
              autoComplete="email"
              className="h-10"
              aria-invalid={errors.email ? true : undefined}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={errors.senha ? true : undefined}>
            <div className="flex items-baseline justify-between gap-2">
              <FieldLabel htmlFor="entrada-senha">Senha</FieldLabel>
              <Link to="/esqueci-a-senha" className={`text-meta ${linkDoEnvelope}`}>
                Esqueci a senha
              </Link>
            </div>
            <Input
              id="entrada-senha"
              type="password"
              autoComplete="current-password"
              className="h-10"
              aria-invalid={errors.senha ? true : undefined}
              {...form.register("senha")}
            />
            <FieldError errors={[errors.senha]} />
          </Field>
        </FieldGroup>
        {motivo === "EMAIL_NOT_VERIFIED" ? (
          <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
            Confirme o seu e-mail antes de entrar. Mandamos um novo link para{" "}
            <strong className="font-semibold">{entrar.variables?.email}</strong>.
          </p>
        ) : (
          motivo && (
            <p role="alert" className="text-meta text-destructive">
              {mensagemDaRecusa(motivo)}
            </p>
          )
        )}
        <Button type="submit" size="lg" className="h-10 w-full" disabled={entrar.isPending}>
          {entrar.isPending ? "Entrando…" : "Entrar"}
        </Button>
        <p className="text-meta text-muted-foreground">
          Ainda não tem acesso?{" "}
          <Link to="/cadastro" className={linkDoEnvelope}>
            Criar acesso
          </Link>
        </p>
      </form>
    </EnvelopeAberto>
  );
}

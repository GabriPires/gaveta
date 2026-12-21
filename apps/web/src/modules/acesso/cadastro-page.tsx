import { type Cadastro, cadastroSchema, codigosDoAcesso, tamanhoDaSenha } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCadastrar } from "@/modules/acesso/hooks/use-cadastrar";

const soPorConvite =
  "Este e-mail não tem Convite. O cadastro no Gaveta é só por convite: peça um a quem administra a sua Casa.";

function mensagemDaRecusa(motivo: string): string {
  switch (motivo) {
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas de cadastro. Espere alguns segundos e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    default:
      return "Não foi possível criar o acesso. Tente de novo.";
  }
}

/** Depois do cadastro: o link de confirmação foi para o e-mail. */
function LinkEnviado({ email }: { email: string }) {
  return (
    <div className="flex flex-col gap-4">
      <TituloDoEnvelope>Confirme o seu e-mail</TituloDoEnvelope>
      <p>
        Enviamos um link para <strong className="font-semibold">{email}</strong>. Abra o e-mail e
        toque no link para terminar o cadastro.
      </p>
      <p className="text-meta text-muted-foreground">
        O link vale por 24 horas. Não chegou? Veja a caixa de spam, ou{" "}
        <Link to="/entrar" className={linkDoEnvelope}>
          entre com o seu e-mail e a sua senha
        </Link>{" "}
        para receber outro.
      </p>
    </div>
  );
}

export function CadastroPage() {
  const cadastrar = useCadastrar();
  const form = useForm({
    resolver: zodResolver(cadastroSchema),
    defaultValues: { nome: "", email: "", senha: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((cadastro: Cadastro) => cadastrar.mutate(cadastro));

  const motivo = cadastrar.isError ? motivoDaRecusa(cadastrar.error) : undefined;
  const semConvite = motivo === codigosDoAcesso.cadastroSoPorConvite;
  const emailInvalido = errors.email !== undefined || semConvite;

  if (cadastrar.isSuccess) {
    return (
      <EnvelopeAberto>
        <LinkEnviado email={cadastrar.variables.email} />
      </EnvelopeAberto>
    );
  }

  return (
    <EnvelopeAberto>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-1">
          <TituloDoEnvelope>Criar acesso</TituloDoEnvelope>
          <p className="text-meta text-muted-foreground">
            O cadastro é só por convite: use o e-mail que foi convidado para o Gaveta.
          </p>
        </div>
        <FieldGroup>
          <Field data-invalid={errors.nome ? true : undefined}>
            <FieldLabel htmlFor="cadastro-nome">Nome</FieldLabel>
            <Input
              id="cadastro-nome"
              autoComplete="name"
              className="h-10"
              aria-invalid={errors.nome ? true : undefined}
              {...form.register("nome")}
            />
            <FieldError errors={[errors.nome]} />
          </Field>
          <Field data-invalid={emailInvalido || undefined}>
            <FieldLabel htmlFor="cadastro-email">E-mail</FieldLabel>
            <Input
              id="cadastro-email"
              type="email"
              autoComplete="email"
              className="h-10"
              aria-invalid={emailInvalido || undefined}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]}>{semConvite ? soPorConvite : undefined}</FieldError>
          </Field>
          <Field data-invalid={errors.senha ? true : undefined}>
            <FieldLabel htmlFor="cadastro-senha">Senha</FieldLabel>
            <Input
              id="cadastro-senha"
              type="password"
              autoComplete="new-password"
              className="h-10"
              aria-invalid={errors.senha ? true : undefined}
              {...form.register("senha")}
            />
            {errors.senha ? (
              <FieldError errors={[errors.senha]} />
            ) : (
              <FieldDescription>{tamanhoDaSenha.min} caracteres ou mais.</FieldDescription>
            )}
          </Field>
        </FieldGroup>
        {motivo && !semConvite && (
          <p role="alert" className="text-meta text-destructive">
            {mensagemDaRecusa(motivo)}
          </p>
        )}
        <Button type="submit" size="lg" className="h-10 w-full" disabled={cadastrar.isPending}>
          {cadastrar.isPending ? "Criando…" : "Criar acesso"}
        </Button>
        <p className="text-meta text-muted-foreground">
          Já tem acesso?{" "}
          <Link to="/entrar" className={linkDoEnvelope}>
            Entrar
          </Link>
        </p>
      </form>
    </EnvelopeAberto>
  );
}

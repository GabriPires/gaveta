import {
  type NovaSenha,
  novaSenhaSchema,
  tamanhoDaSenha,
  validadeDoLinkDeNovaSenha,
} from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Carimbo } from "@/components/carimbo";
import { EnvelopeAberto, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataDoCarimbo, hojeDeQuemVe } from "@/lib/datas";
import { useCriarNovaSenha } from "@/modules/acesso/hooks/use-criar-nova-senha";

const botaoDeLargura = cn(buttonVariants({ size: "lg" }), "h-10 w-full");

function mensagemDaRecusa(motivo: string): string {
  switch (motivo) {
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas seguidas. Espere um pouco e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    default:
      return "Não foi possível salvar a nova senha. Tente de novo.";
  }
}

function LinkInvalido() {
  return (
    <div className="flex flex-col gap-4">
      <TituloDoEnvelope>Este link não vale mais</TituloDoEnvelope>
      <p>Ele vale por {validadeDoLinkDeNovaSenha.texto} e funciona uma vez só.</p>
      <p className="text-meta text-muted-foreground">
        Peça outro link: ele chega no e-mail do seu acesso.
      </p>
      <Link to="/esqueci-a-senha" className={cn(botaoDeLargura, "mt-2")}>
        Pedir outro link
      </Link>
    </div>
  );
}

function SenhaCriada({ token }: { token: string }) {
  return (
    <div className="flex flex-col items-start gap-6">
      <Carimbo
        linhas={["Senha nova", dataDoCarimbo(hojeDeQuemVe())]}
        size="lg"
        semente={token}
        className="text-[1.35rem]"
      />
      <div className="flex flex-col gap-2">
        <TituloDoEnvelope>Tudo certo</TituloDoEnvelope>
        <p className="text-muted-foreground">
          Entre com a nova senha. Nos outros aparelhos, o Gaveta pede a senha de novo.
        </p>
      </div>
      <Link to="/entrar" className={botaoDeLargura}>
        Entrar
      </Link>
    </div>
  );
}

function CriarNovaSenha({ token }: { token: string }) {
  const criar = useCriarNovaSenha();
  const form = useForm({
    resolver: zodResolver(novaSenhaSchema),
    defaultValues: { senhaNova: "", confirmacao: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(({ senhaNova }: NovaSenha) =>
    criar.mutate({ token, senhaNova }),
  );

  if (criar.isSuccess) return <SenhaCriada token={token} />;
  const motivo = criar.isError ? motivoDaRecusa(criar.error) : undefined;
  // O token venceu, já foi usado ou nunca existiu.
  if (motivo === "INVALID_TOKEN" || motivo === "USER_NOT_FOUND") return <LinkInvalido />;

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
      <TituloDoEnvelope>Crie uma nova senha</TituloDoEnvelope>
      <FieldGroup>
        <Field data-invalid={errors.senhaNova ? true : undefined}>
          <FieldLabel htmlFor="nova-senha-senha">Nova senha</FieldLabel>
          <Input
            id="nova-senha-senha"
            type="password"
            autoComplete="new-password"
            className="h-10"
            aria-invalid={errors.senhaNova ? true : undefined}
            {...form.register("senhaNova")}
          />
          {errors.senhaNova ? (
            <FieldError errors={[errors.senhaNova]} />
          ) : (
            <FieldDescription>{tamanhoDaSenha.min} caracteres ou mais.</FieldDescription>
          )}
        </Field>
        <Field data-invalid={errors.confirmacao ? true : undefined}>
          <FieldLabel htmlFor="nova-senha-confirmacao">Repita a nova senha</FieldLabel>
          <Input
            id="nova-senha-confirmacao"
            type="password"
            autoComplete="new-password"
            className="h-10"
            aria-invalid={errors.confirmacao ? true : undefined}
            {...form.register("confirmacao")}
          />
          <FieldError errors={[errors.confirmacao]} />
        </Field>
      </FieldGroup>
      <p className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
        Ao salvar, o Gaveta sai de todos os aparelhos em que você estava conectado.
      </p>
      {motivo && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaRecusa(motivo)}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10 w-full" disabled={criar.isPending}>
        {criar.isPending ? "Salvando…" : "Salvar a nova senha"}
      </Button>
    </form>
  );
}

/**
 * Onde o link do e-mail de "Esqueci a senha" abre (a variante A do ticket #6,
 * "Telas próprias"). O token só se confere ao salvar: a API não diz antes se
 * ele ainda vale.
 */
export function NovaSenhaPage({ token }: { token?: string }) {
  return (
    <EnvelopeAberto>{token ? <CriarNovaSenha token={token} /> : <LinkInvalido />}</EnvelopeAberto>
  );
}

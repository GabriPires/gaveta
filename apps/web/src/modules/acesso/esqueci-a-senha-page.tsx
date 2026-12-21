import {
  type PedidoDeNovaSenha,
  pedidoDeNovaSenhaSchema,
  validadeDoLinkDeNovaSenha,
} from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { usePedirNovaSenha } from "@/modules/acesso/hooks/use-pedir-nova-senha";

function mensagemDaRecusa(motivo: string): string {
  switch (motivo) {
    case "MUITAS_TENTATIVAS":
      return "Muitos pedidos seguidos. Espere um minuto e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    default:
      return "Não foi possível mandar o link. Tente de novo.";
  }
}

/**
 * "Esqueci a senha" (a variante A do ticket #6, "Telas próprias"): pede o link
 * para criar uma nova senha e, depois, manda conferir o e-mail. A API responde
 * igual, exista o e-mail ou não, e a tela também.
 */
export function EsqueciASenhaPage() {
  const pedido = usePedirNovaSenha();
  // O formulário fica de pé enquanto a pessoa confere o e-mail: "mande de novo" volta com o e-mail.
  const form = useForm({
    resolver: zodResolver(pedidoDeNovaSenhaSchema),
    defaultValues: { email: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((dados: PedidoDeNovaSenha) => pedido.mutate(dados));

  if (pedido.isSuccess) {
    return (
      <EnvelopeAberto>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <TituloDoEnvelope>Confira o seu e-mail</TituloDoEnvelope>
            <p>
              Se houver um acesso com{" "}
              <strong className="font-semibold">{pedido.variables.email}</strong>, o link para criar
              uma nova senha já está lá.
            </p>
            <p className="text-meta text-muted-foreground">
              O link vale por {validadeDoLinkDeNovaSenha.texto} e funciona uma vez só. Não achou?
              Olhe o spam ou{" "}
              <button type="button" className={linkDoEnvelope} onClick={() => pedido.reset()}>
                mande de novo
              </button>
              .
            </p>
          </div>
          <Link
            to="/entrar"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 w-full")}
          >
            Voltar para Entrar
          </Link>
        </div>
      </EnvelopeAberto>
    );
  }

  return (
    <EnvelopeAberto>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-2">
          <TituloDoEnvelope>Esqueci a senha</TituloDoEnvelope>
          <p className="text-muted-foreground">
            Informe o e-mail do seu acesso. Mandamos um link para você criar uma nova senha.
          </p>
        </div>
        <Field data-invalid={errors.email ? true : undefined}>
          <FieldLabel htmlFor="nova-senha-email">E-mail</FieldLabel>
          <Input
            id="nova-senha-email"
            type="email"
            autoComplete="email"
            className="h-10"
            aria-invalid={errors.email ? true : undefined}
            {...form.register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>
        {pedido.isError && (
          <p role="alert" className="text-meta text-destructive">
            {mensagemDaRecusa(motivoDaRecusa(pedido.error))}
          </p>
        )}
        <Button type="submit" size="lg" className="h-10 w-full" disabled={pedido.isPending}>
          {pedido.isPending ? "Mandando…" : "Mandar o link"}
        </Button>
        <p className="text-meta text-muted-foreground">
          Lembrou?{" "}
          <Link to="/entrar" className={linkDoEnvelope}>
            Entrar
          </Link>
        </p>
      </form>
    </EnvelopeAberto>
  );
}

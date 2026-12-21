import { type Casa, type Sessao, type TrocaDeSenha, trocaDeSenhaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Carimbo } from "@/components/carimbo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataDoCarimbo, hojeDeQuemVe } from "@/lib/datas";
import { useTrocarSenha } from "@/modules/acesso/hooks/use-trocar-senha";
import { CabecalhoDoCelular } from "@/modules/casas/components/casa-layout";

// No celular, a ação principal fica fixa no pé, de largura cheia (DESIGN.md).
const rodapeDoCelular =
  "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:border-t max-lg:bg-card max-lg:p-3";

const botaoDoCabecalho =
  "flex size-11 shrink-0 items-center justify-center rounded-sm outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 [&_svg]:size-5";

function mensagemDaRecusa(motivo: string): string {
  switch (motivo) {
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    case "UNAUTHORIZED":
      return "A sua sessão terminou. Entre de novo para trocar a senha.";
    default:
      return "Não foi possível trocar a senha. Tente de novo.";
  }
}

function SecaoSenha() {
  const trocar = useTrocarSenha();
  const form = useForm({
    resolver: zodResolver(trocaDeSenhaSchema),
    defaultValues: { senhaAtual: "", senhaNova: "", confirmacao: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((troca: TrocaDeSenha) =>
    trocar.mutate(troca, {
      onError: (error) => {
        if (motivoDaRecusa(error) === "INVALID_PASSWORD") {
          form.setError(
            "senhaAtual",
            { message: "A senha atual não confere." },
            { shouldFocus: true },
          );
        }
      },
    }),
  );

  const motivo = trocar.isError ? motivoDaRecusa(trocar.error) : undefined;

  return (
    <section
      aria-labelledby="preferencias-senha"
      className="grid gap-4 border-t pt-6 lg:grid-cols-[16rem_minmax(0,26rem)] lg:gap-10"
    >
      <div className="flex flex-col gap-1.5">
        <h2 id="preferencias-senha" className="text-title">
          Senha
        </h2>
        <p className="text-meta text-muted-foreground">
          Ao trocar, o Gaveta sai dos outros aparelhos em que você está conectado. Este continua.
        </p>
      </div>
      {trocar.isSuccess ? (
        <div className="flex flex-col items-start gap-3">
          <Carimbo
            linhas={["Senha trocada", dataDoCarimbo(hojeDeQuemVe())]}
            semente={`senha-trocada-${trocar.submittedAt}`}
          />
          <p className="text-muted-foreground">
            O Gaveta saiu dos outros aparelhos. Este continua conectado.
          </p>
        </div>
      ) : (
        <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.senhaAtual ? true : undefined}>
              <FieldLabel htmlFor="troca-senha-atual">Senha atual</FieldLabel>
              <Input
                id="troca-senha-atual"
                type="password"
                autoComplete="current-password"
                className="h-10"
                aria-invalid={errors.senhaAtual ? true : undefined}
                {...form.register("senhaAtual")}
              />
              <FieldError errors={[errors.senhaAtual]} />
            </Field>
            <Field data-invalid={errors.senhaNova ? true : undefined}>
              <FieldLabel htmlFor="troca-senha-nova">Nova senha</FieldLabel>
              <Input
                id="troca-senha-nova"
                type="password"
                autoComplete="new-password"
                className="h-10"
                aria-invalid={errors.senhaNova ? true : undefined}
                {...form.register("senhaNova")}
              />
              {errors.senhaNova ? (
                <FieldError errors={[errors.senhaNova]} />
              ) : (
                <FieldDescription>8 caracteres ou mais.</FieldDescription>
              )}
            </Field>
            <Field data-invalid={errors.confirmacao ? true : undefined}>
              <FieldLabel htmlFor="troca-senha-confirmacao">Repita a nova senha</FieldLabel>
              <Input
                id="troca-senha-confirmacao"
                type="password"
                autoComplete="new-password"
                className="h-10"
                aria-invalid={errors.confirmacao ? true : undefined}
                {...form.register("confirmacao")}
              />
              <FieldError errors={[errors.confirmacao]} />
            </Field>
          </FieldGroup>
          {motivo && motivo !== "INVALID_PASSWORD" && (
            <p role="alert" className="text-meta text-destructive">
              {mensagemDaRecusa(motivo)}
            </p>
          )}
          <div className={rodapeDoCelular}>
            <Button
              type="submit"
              size="lg"
              className="h-10 max-lg:h-11 max-lg:w-full"
              disabled={trocar.isPending}
            >
              {trocar.isPending ? "Trocando…" : "Trocar a senha"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

/**
 * As Preferências do Usuário (a variante A do ticket #6, "Preferências"), na
 * casca da Casa aberta. Nascem com a troca de senha; os Lembretes e a exclusão
 * do acesso entram aqui depois. No desktop, abrem pelo pé da lateral; no
 * celular, pelo menu do seletor de Casa.
 */
export function PreferenciasPage({ casa, usuario }: { casa: Casa; usuario: Sessao["usuario"] }) {
  return (
    <div className="flex flex-col gap-8 px-4 py-6 max-lg:pb-24 lg:px-10 lg:py-8">
      <CabecalhoDoCelular>
        <Link
          to="/casas/$casaId"
          params={{ casaId: casa.id }}
          aria-label="Voltar para o Painel"
          className={botaoDoCabecalho}
        >
          <ArrowLeftIcon />
        </Link>
        <span className="truncate font-[650]">Preferências</span>
      </CabecalhoDoCelular>
      <div className="flex flex-col gap-1">
        <h1 className="text-display max-lg:text-[1.75rem]">Preferências</h1>
        <p className="text-meta text-muted-foreground">
          {usuario.nome} · {usuario.email}
        </p>
      </div>
      <SecaoSenha />
    </div>
  );
}

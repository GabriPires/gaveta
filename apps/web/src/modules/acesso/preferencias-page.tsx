import { type Sessao, type TrocaDeSenha, tamanhoDaSenha, trocaDeSenhaSchema } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Carimbo } from "@/components/carimbo";
import { botaoDoCabecalho, CabecalhoDoCelular } from "@/components/celular";
import { Secao } from "@/components/secao";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataDoCarimbo, hojeDeQuemVe } from "@/lib/datas";
import { ExclusaoDoAcesso } from "@/modules/acesso/components/exclusao-do-acesso";
import { useTrocarSenha } from "@/modules/acesso/hooks/use-trocar-senha";
import { mensagemDaRecusa } from "@/modules/acesso/recusa-da-senha";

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
    <Secao
      titulo="Senha"
      descricao="Ao trocar, o Gaveta sai dos outros aparelhos em que você está conectado. Este continua."
    >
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
                <FieldDescription>{tamanhoDaSenha.min} caracteres ou mais.</FieldDescription>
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
              {mensagemDaRecusa(motivo, "trocar a senha")}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="h-10 self-start max-lg:h-11 max-lg:w-full"
            disabled={trocar.isPending}
          >
            {trocar.isPending ? "Trocando…" : "Trocar a senha"}
          </Button>
        </form>
      )}
    </Secao>
  );
}

/**
 * As Preferências do Usuário (a variante A do ticket #6, "Preferências"), na
 * casca da Casa aberta: a troca de senha e a exclusão do acesso. Os Lembretes
 * entram aqui depois. No desktop, abrem pelo pé da lateral; no
 * celular, pelo menu do seletor de Casa.
 */
export function PreferenciasPage({
  casaId,
  usuario,
}: {
  casaId: string;
  usuario: Sessao["usuario"];
}) {
  return (
    <div className="flex flex-col gap-8 px-4 py-6 max-lg:pb-10 lg:px-10 lg:py-8">
      <CabecalhoDoCelular>
        <Link
          to="/casas/$casaId"
          params={{ casaId }}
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
      <Secao
        titulo="Excluir o acesso"
        descricao="Você sai de todas as Casas, e o seu e-mail e a sua senha são apagados. Os registros que você criou continuam nas Casas, com o seu nome."
      >
        <ExclusaoDoAcesso />
      </Secao>
    </div>
  );
}

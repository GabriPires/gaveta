import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { confirmarEmail } from "@/api/acesso";
import { Carimbo } from "@/components/carimbo";
import { dataDoCarimbo } from "@/components/datador";
import { Button } from "@/components/ui/button";
import { AcessoLayout, AcessoTitulo } from "@/modules/acesso/components/acesso-layout";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";

/** Uma vez por token: o link abre a sessão só no primeiro uso. */
export const confirmacaoQueryOptions = (token: string) =>
  queryOptions({
    queryKey: ["confirmacao-de-email", token],
    queryFn: async () => {
      await confirmarEmail(token);
      return true;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
  });

function LinkInvalido() {
  return (
    <div className="flex flex-col gap-4">
      <AcessoTitulo>Este link não vale mais</AcessoTitulo>
      <p>Ele venceu ou já foi usado.</p>
      <p className="text-meta text-muted-foreground">
        Entre com o seu e-mail e a sua senha: se o e-mail ainda não estiver confirmado, o Gaveta
        manda um link novo.
      </p>
      <Button size="lg" className="mt-2 h-10 w-full" render={<Link to="/entrar" />}>
        Entrar
      </Button>
    </div>
  );
}

function Confirmando({ token }: { token: string }) {
  const confirmacao = useQuery(confirmacaoQueryOptions(token));
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (confirmacao.isPending)
    return <p className="text-muted-foreground">Confirmando o seu e-mail…</p>;
  if (confirmacao.isError) return <LinkInvalido />;

  const abrir = async () => {
    await queryClient.invalidateQueries({ queryKey: sessaoQueryOptions.queryKey });
    await navigate({ to: "/" });
  };
  return (
    <div className="flex flex-col items-start gap-6">
      <Carimbo
        linhas={["E-mail confirmado", dataDoCarimbo(new Date())]}
        size="lg"
        semente={token}
        className="text-[1.35rem]"
      />
      <div className="flex flex-col gap-2">
        <AcessoTitulo>Tudo certo</AcessoTitulo>
        <p className="text-muted-foreground">O seu acesso ao Gaveta está pronto.</p>
      </div>
      <Button size="lg" className="h-10 w-full" onClick={abrir}>
        Abrir o Gaveta
      </Button>
    </div>
  );
}

/** Onde o link do e-mail de confirmação abre. */
export function ConfirmacaoPage({ token }: { token?: string }) {
  return <AcessoLayout>{token ? <Confirmando token={token} /> : <LinkInvalido />}</AcessoLayout>;
}

import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Carimbo } from "@/components/carimbo";
import { EnvelopeAberto, TituloDoEnvelope } from "@/components/envelope-aberto";
import { LinkBotao } from "@/components/link-botao";
import { Button } from "@/components/ui/button";
import { dataDoCarimbo, hojeDeQuemVe } from "@/lib/datas";
import { useConfirmacaoDeEmail } from "@/modules/acesso/hooks/use-confirmacao-de-email";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";

function LinkInvalido() {
  return (
    <div className="flex flex-col gap-4">
      <TituloDoEnvelope>Este link não vale mais</TituloDoEnvelope>
      <p>Ele venceu ou já foi usado.</p>
      <p className="text-meta text-muted-foreground">
        Entre com o seu e-mail e a sua senha: se o e-mail ainda não estiver confirmado, o Gaveta
        manda um link novo.
      </p>
      <LinkBotao to="/entrar" size="lg" className="mt-2 h-10 w-full">
        Entrar
      </LinkBotao>
    </div>
  );
}

function Confirmando({ token }: { token: string }) {
  const confirmacao = useConfirmacaoDeEmail(token);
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
        linhas={["E-mail confirmado", dataDoCarimbo(hojeDeQuemVe())]}
        size="lg"
        semente={token}
        className="text-[1.35rem]"
      />
      <div className="flex flex-col gap-2">
        <TituloDoEnvelope>Tudo certo</TituloDoEnvelope>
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
  return (
    <EnvelopeAberto>{token ? <Confirmando token={token} /> : <LinkInvalido />}</EnvelopeAberto>
  );
}

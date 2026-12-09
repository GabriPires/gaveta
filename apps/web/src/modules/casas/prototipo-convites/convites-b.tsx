// PROTÓTIPO (ticket #8), variante B, "Lista e painel": Convites como seção própria, no
// padrão de lista e detalhe do DESIGN.md. No desktop, a tabela com o prazo como Dia à
// esquerda e, à direita, o painel de 23rem com o Convite escolhido (Reenviar, Cancelar) ou
// o formulário de convidar. No celular, a lista; tocar abre o Convite numa tela própria, e
// "Convidar" é o botão fixo no pé, que abre a tela de cadastro.
import { cn } from "cn";
import { ArrowLeftIcon, MailIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Carimbo } from "@/components/carimbo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CascaDaCasa } from "@/modules/casas/prototipo-convites/casca";
import {
  administradora,
  type ConviteFicticio,
  casa,
  dataCurta,
  type TelaDosConvites,
} from "@/modules/casas/prototipo-convites/dados";
import { useConvitesFicticios } from "@/modules/casas/prototipo-convites/estado";

function Dia({ data, apagado }: { data: string; apagado?: boolean }) {
  const [dia, mes] = dataCurta(data).split(" ");
  return (
    <span className={cn("flex w-10 flex-col items-center", apagado && "opacity-50")}>
      <span className="text-date font-stretch-condensed">{dia}</span>
      <span className="text-[0.72rem] font-[650] tracking-[0.06em] text-muted-foreground">
        {mes}
      </span>
    </span>
  );
}

function FormularioDeConvite({
  onConvidar,
  onFechar,
}: {
  onConvidar: (email: string) => void;
  onFechar?: () => void;
}) {
  const [email, setEmail] = useState("");
  return (
    <form
      id="b-form"
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (email.trim()) onConvidar(email);
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-headline">Convidar</h2>
          <p className="text-meta text-muted-foreground">para {casa.nome}</p>
        </div>
        {onFechar && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Fechar"
            className="max-lg:hidden"
            onClick={onFechar}
          >
            <XIcon />
          </Button>
        )}
      </div>
      <Field>
        <FieldLabel htmlFor="b-email">E-mail</FieldLabel>
        <Input
          id="b-email"
          type="email"
          className="h-10"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoFocus
        />
        <FieldDescription>
          A pessoa recebe um link que vale 7 dias. Quem não tem acesso cria o seu por ele.
        </FieldDescription>
      </Field>
      <Button type="submit" size="lg" className="h-10 w-full max-lg:hidden">
        Enviar Convite
      </Button>
    </form>
  );
}

function DetalheDoConvite({
  convite,
  onReenviar,
  onCancelar,
}: {
  convite: ConviteFicticio;
  onReenviar: () => void;
  onCancelar: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-headline break-all">{convite.email}</h2>
        <p className="text-meta text-muted-foreground">convidado por {administradora.nome}</p>
      </div>
      {convite.situacao === "expirado" && (
        <Carimbo
          linhas={["Expirou", `${dataCurta(convite.expiraEm)} 2026`]}
          tinta="vermelha"
          semente={convite.id}
          className="self-start"
        />
      )}
      <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 text-[0.95rem]">
        <dt className="text-muted-foreground">Enviado</dt>
        <dd>{dataCurta(convite.enviadoEm)} 2026</dd>
        <dt className="text-muted-foreground">Vale até</dt>
        <dd>{dataCurta(convite.expiraEm)} 2026</dd>
      </dl>
      <div className="flex flex-col gap-2">
        <Button variant="outline" size="lg" className="h-10" onClick={onReenviar}>
          Reenviar o link
        </Button>
        <p className="text-meta text-muted-foreground">
          Um link novo, que vale mais 7 dias. O anterior deixa de valer.
        </p>
      </div>
      <Button variant="ghost" className="self-start text-destructive" onClick={onCancelar}>
        Cancelar o Convite
      </Button>
    </div>
  );
}

export function ConvitesB({ tela }: { tela: TelaDosConvites }) {
  const { convites, aviso, convidar, reenviar, cancelar } = useConvitesFicticios(tela);
  const [escolhido, setEscolhido] = useState<string | null>(tela === "lista" ? "c3" : null);
  const [convidando, setConvidando] = useState(tela === "convidar");
  const aberto = convites.find((c) => c.id === escolhido);

  const onConvidar = (email: string) => {
    const novo = convidar(email);
    setConvidando(false);
    setEscolhido(novo.id);
  };

  const painel = convidando ? (
    <FormularioDeConvite onConvidar={onConvidar} onFechar={() => setConvidando(false)} />
  ) : aberto ? (
    <DetalheDoConvite
      convite={aberto}
      onReenviar={() => reenviar(aberto.id)}
      onCancelar={() => {
        cancelar(aberto.id);
        setEscolhido(null);
      }}
    />
  ) : (
    <p className="text-meta text-muted-foreground">Escolha um Convite para reenviar ou cancelar.</p>
  );

  // Celular: o Convite aberto ou o formulário viram uma tela própria.
  const telaDoCelular = convidando || aberto;

  return (
    <CascaDaCasa
      itens={[{ nome: "Convites", icone: MailIcon, ativo: true }]}
      cabecalhoCelular={
        telaDoCelular ? (
          <div className="flex h-14 items-center gap-2 px-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Voltar"
              className="size-11 hover:bg-sidebar-accent"
              onClick={() => {
                setConvidando(false);
                setEscolhido(null);
              }}
            >
              <ArrowLeftIcon />
            </Button>
            <span className="font-[650]">{convidando ? "Convidar" : "Convite"}</span>
          </div>
        ) : undefined
      }
      rodapeCelular={
        convidando ? (
          <Button size="lg" className="h-11 w-full" type="submit" form="b-form">
            Enviar Convite
          </Button>
        ) : !aberto ? (
          <Button size="lg" className="h-11 w-full" onClick={() => setConvidando(true)}>
            Convidar
          </Button>
        ) : undefined
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[1fr_23rem]">
        <div
          className={cn(
            "flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8",
            telaDoCelular && "max-lg:hidden",
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-display max-lg:text-[1.75rem]">Convites</h1>
              <p className="text-meta text-muted-foreground">esperando resposta</p>
            </div>
            <Button size="lg" className="h-10 max-lg:hidden" onClick={() => setConvidando(true)}>
              Convidar
            </Button>
          </div>
          {aviso && (
            <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
              {aviso}
            </p>
          )}
          {convites.length === 0 ? (
            <p className="max-w-prose text-meta text-muted-foreground">
              Nenhum Convite esperando resposta. Convide quem mora com você para dividir os
              registros da Casa.
            </p>
          ) : (
            <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
              <li className="hidden border-b px-4 py-2.5 text-label text-muted-foreground lg:grid lg:grid-cols-[3.5rem_1fr_auto] lg:gap-4">
                <span className="text-center">Vale até</span>
                <span>E-mail</span>
                <span>Situação</span>
              </li>
              {convites.map((convite) => (
                <li key={convite.id} className="border-b last:border-0">
                  <button
                    type="button"
                    onClick={() => {
                      setConvidando(false);
                      setEscolhido(convite.id);
                    }}
                    className={cn(
                      "grid w-full grid-cols-[3.5rem_1fr_auto] items-center gap-4 px-4 py-3 text-left hover:bg-muted",
                      escolhido === convite.id &&
                        "bg-accent text-accent-foreground hover:bg-accent",
                    )}
                  >
                    <Dia data={convite.expiraEm} apagado={convite.situacao === "expirado"} />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-[620]">{convite.email}</span>
                      <span className="text-meta text-muted-foreground">
                        enviado {dataCurta(convite.enviadoEm)}
                      </span>
                    </span>
                    {convite.situacao === "expirado" ? (
                      <Carimbo
                        linhas={["Expirou"]}
                        tinta="vermelha"
                        size="sm"
                        semente={convite.id}
                      />
                    ) : (
                      <span />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside
          className={cn(
            "border-l bg-card px-6 py-8 lg:sticky lg:top-0 lg:h-svh",
            telaDoCelular ? "max-lg:border-0 max-lg:px-4 max-lg:py-6" : "max-lg:hidden",
          )}
        >
          {painel}
        </aside>
      </div>
    </CascaDaCasa>
  );
}

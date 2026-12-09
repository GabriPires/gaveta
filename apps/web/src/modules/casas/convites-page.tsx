import {
  type Casa,
  type Convite,
  codigosDosConvites,
  diasDeValidadeDoConvite,
  type NovoConvite,
  novoConviteSchema,
} from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { ArrowLeftIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { isConviteNaoEncontrado } from "@/api/convites";
import { Carimbo } from "@/components/carimbo";
import { Dia } from "@/components/dia";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataCurtaDoCarimbo, dataDeQuemVe, dataDoCarimbo, horaDeQuemVe } from "@/lib/datas";
import { CabecalhoDoCelular } from "@/modules/casas/components/casa-layout";
import {
  useCancelarConvite,
  useConvidar,
  useReenviarConvite,
} from "@/modules/casas/hooks/use-convites";

/** O que a tela mostra: a lista, o formulário de convidar ou um Convite, pelo id. */
type Vista = "lista" | "convidar" | (string & {});

interface Aviso {
  /** A vista em que o aviso aparece. Some quando a pessoa sai dela. */
  vista: Vista;
  texto: string;
  falha?: boolean;
}

/** Um instante no relógio de quem vê, no formato do datador: "18 MAR 2026, 14:05". */
function instante(iso: string) {
  return `${dataDoCarimbo(dataDeQuemVe(iso))}, ${horaDeQuemVe(iso)}`;
}

function mensagemDaFalha(motivo: string, acao: string): string {
  if (motivo === "SEM_CONEXAO") {
    return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
  }
  return `Não foi possível ${acao}. Tente de novo.`;
}

const recusasDoConvite: Partial<Record<string, string>> = {
  [codigosDosConvites.conviteAberto]:
    "Este e-mail já tem um Convite aberto nesta Casa. Reenvie o que está na lista.",
  [codigosDosConvites.jaEMembro]: "Esta pessoa já é Membro da Casa.",
};

// No celular, a ação principal fica fixa no pé, de largura cheia (DESIGN.md).
const rodapeDoCelular =
  "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:border-t max-lg:bg-card max-lg:p-3";

const botaoDoCabecalho =
  "flex size-11 shrink-0 items-center justify-center rounded-sm outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 [&_svg]:size-5";

function AvisoDaVista({ aviso }: { aviso: Aviso | null }) {
  if (!aviso) return null;
  return aviso.falha ? (
    <p role="alert" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta text-destructive">
      {aviso.texto}
    </p>
  ) : (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {aviso.texto}
    </p>
  );
}

function FormularioDeConvite({
  casa,
  onEnviado,
}: {
  casa: Casa;
  onEnviado: (convite: Convite) => void;
}) {
  const convidar = useConvidar(casa.id);
  const form = useForm({
    resolver: zodResolver(novoConviteSchema),
    defaultValues: { email: "" },
  });
  const { errors } = form.formState;
  const motivo = convidar.isError ? motivoDaRecusa(convidar.error) : undefined;
  const recusa = motivo ? recusasDoConvite[motivo] : undefined;
  const emailInvalido = errors.email !== undefined || recusa !== undefined;

  const onSubmit = form.handleSubmit((novo: NovoConvite) =>
    convidar.mutate(novo, { onSuccess: onEnviado }),
  );

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-headline">Convidar</h2>
          <p className="text-meta text-muted-foreground">para {casa.nome}</p>
        </div>
        <Link
          to="/casas/$casaId/convites"
          params={{ casaId: casa.id }}
          aria-label="Fechar"
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "max-lg:hidden")}
        >
          <XIcon />
        </Link>
      </div>
      <Field data-invalid={emailInvalido || undefined}>
        <FieldLabel htmlFor="convite-email">E-mail</FieldLabel>
        <Input
          id="convite-email"
          type="email"
          autoComplete="off"
          className="h-10"
          aria-invalid={emailInvalido || undefined}
          {...form.register("email")}
        />
        {emailInvalido ? (
          <FieldError errors={[errors.email]}>{recusa}</FieldError>
        ) : (
          <FieldDescription>
            A pessoa recebe um link que vale {diasDeValidadeDoConvite} dias. Quem ainda não tem
            acesso ao Gaveta cria o seu por ele.
          </FieldDescription>
        )}
      </Field>
      {motivo && !recusa && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaFalha(motivo, "enviar o Convite")}
        </p>
      )}
      <div className={rodapeDoCelular}>
        <Button
          type="submit"
          size="lg"
          className="h-10 w-full max-lg:h-11"
          disabled={convidar.isPending}
        >
          {convidar.isPending ? "Enviando…" : "Enviar Convite"}
        </Button>
      </div>
    </form>
  );
}

function DetalheDoConvite({
  casaId,
  convite,
  aviso,
  onReenviado,
  onCancelado,
  onForaDaLista,
}: {
  casaId: string;
  convite: Convite;
  aviso: Aviso | null;
  onReenviado: (reenviado: Convite) => void;
  onCancelado: () => void;
  /** O Convite foi aceito ou cancelado por outro caminho enquanto a tela estava aberta. */
  onForaDaLista: () => void;
}) {
  const reenviar = useReenviarConvite(casaId);
  const cancelar = useCancelarConvite(casaId);
  const ocupado = reenviar.isPending || cancelar.isPending;
  const expirado = convite.situacao === "expirado";

  const quandoFalhar = (error: Error) => {
    if (isConviteNaoEncontrado(error)) onForaDaLista();
  };
  const falha = [
    { erro: reenviar.error, acao: "reenviar o link" },
    { erro: cancelar.error, acao: "cancelar o Convite" },
  ].find(({ erro }) => erro && !isConviteNaoEncontrado(erro));

  return (
    <div className="flex flex-col gap-6">
      <AvisoDaVista aviso={aviso} />
      <div className="flex flex-col gap-1">
        <h2 className="text-headline break-all">{convite.email}</h2>
        <p className="text-meta text-muted-foreground">
          {expirado ? "o link expirou sem resposta" : "esperando resposta"}
        </p>
      </div>
      {expirado && (
        <Carimbo
          linhas={["Expirou", dataDoCarimbo(dataDeQuemVe(convite.expiraEm))]}
          tinta="vermelha"
          semente={convite.id}
          className="self-start"
        />
      )}
      <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 text-[0.95rem]">
        <dt className="text-muted-foreground">Enviado</dt>
        <dd>{instante(convite.enviadoEm)}</dd>
        {!expirado && (
          <>
            <dt className="text-muted-foreground">Vale até</dt>
            <dd>{instante(convite.expiraEm)}</dd>
          </>
        )}
      </dl>
      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          size="lg"
          className="h-10"
          disabled={ocupado}
          onClick={() =>
            reenviar.mutate(convite.id, { onSuccess: onReenviado, onError: quandoFalhar })
          }
        >
          {reenviar.isPending ? "Reenviando…" : "Reenviar o link"}
        </Button>
        <p className="text-meta text-muted-foreground">
          Um link novo, que vale mais {diasDeValidadeDoConvite} dias. O anterior deixa de valer.
        </p>
      </div>
      {falha && (
        <p role="alert" className="text-meta text-destructive">
          {mensagemDaFalha(motivoDaRecusa(falha.erro), falha.acao)}
        </p>
      )}
      <Button
        variant="ghost"
        className="self-start text-destructive"
        disabled={ocupado}
        onClick={() =>
          cancelar.mutate(convite.id, { onSuccess: onCancelado, onError: quandoFalhar })
        }
      >
        {cancelar.isPending ? "Cancelando…" : "Cancelar o Convite"}
      </Button>
    </div>
  );
}

/**
 * Os Convites da Casa, para o Administrador (a variante B do ticket #8, "Lista
 * e painel"). No desktop, a lista com o prazo de cada Convite e, à direita, o
 * painel com o Convite escolhido ou o formulário de convidar. No celular, o
 * Convite e o formulário abrem como telas próprias, com o cabeçalho de voltar.
 */
export function ConvitesPage({
  casa,
  convites,
  conviteId,
  convidando,
}: {
  casa: Casa;
  convites: Convite[];
  /** O Convite escolhido na lista. */
  conviteId?: string;
  convidando: boolean;
}) {
  const navigate = useNavigate();
  const escolhido = convidando ? undefined : convites.find((convite) => convite.id === conviteId);
  const vista: Vista = convidando ? "convidar" : (escolhido?.id ?? "lista");

  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [vistaDoAviso, setVistaDoAviso] = useState(vista);
  if (vistaDoAviso !== vista) {
    // Saiu da vista: o aviso dela não vale para a próxima.
    setVistaDoAviso(vista);
    if (aviso && aviso.vista !== vista) setAviso(null);
  }
  const avisoDaVista = aviso?.vista === vista ? aviso : null;

  const lista = { to: "/casas/$casaId/convites", params: { casaId: casa.id } } as const;
  const voltarParaALista = (novo: Omit<Aviso, "vista">) => {
    setAviso({ ...novo, vista: "lista" });
    return navigate(lista);
  };

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[1fr_23rem]">
      <div
        className={cn(
          "flex flex-col gap-6 px-4 py-6 max-lg:pb-24 lg:px-8 lg:py-8",
          vista !== "lista" && "max-lg:hidden",
        )}
      >
        {vista === "lista" && (
          <CabecalhoDoCelular>
            <Link
              to="/casas/$casaId"
              params={{ casaId: casa.id }}
              aria-label="Voltar para o Painel"
              className={botaoDoCabecalho}
            >
              <ArrowLeftIcon />
            </Link>
            <span className="truncate font-[650]">Convites</span>
          </CabecalhoDoCelular>
        )}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-display max-lg:text-[1.75rem]">Convites</h1>
            <p className="text-meta text-muted-foreground">esperando resposta</p>
          </div>
          <div className={rodapeDoCelular}>
            <Link
              {...lista}
              search={{ convidar: true }}
              className={cn(buttonVariants({ size: "lg" }), "h-10 max-lg:h-11 max-lg:w-full")}
            >
              Convidar
            </Link>
          </div>
        </div>
        {vista === "lista" && <AvisoDaVista aviso={avisoDaVista} />}
        {convites.length === 0 ? (
          <p className="max-w-prose text-meta text-muted-foreground">
            Nenhum Convite esperando resposta. Convide quem mora com você para dividir os registros
            da Casa.
          </p>
        ) : (
          <ul
            aria-label="Convites esperando resposta"
            className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border"
          >
            <li
              aria-hidden
              className="hidden border-b px-4 py-2.5 text-label text-muted-foreground lg:grid lg:grid-cols-[3.5rem_1fr_auto] lg:gap-4"
            >
              <span className="text-center">Vale até</span>
              <span>E-mail</span>
              <span>Situação</span>
            </li>
            {convites.map((convite) => (
              <li key={convite.id} className="border-b last:border-0">
                <Link
                  {...lista}
                  search={{ convite: convite.id }}
                  className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted max-lg:py-3.5"
                  activeProps={{ className: "bg-accent text-accent-foreground hover:bg-accent" }}
                >
                  <span className="justify-self-center">
                    <span className="sr-only">Vale até </span>
                    <Dia
                      data={dataDeQuemVe(convite.expiraEm)}
                      className={cn(convite.situacao === "expirado" && "opacity-50")}
                    />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-[620]">{convite.email}</span>
                    <span className="text-meta text-muted-foreground">
                      enviado em {dataCurtaDoCarimbo(dataDeQuemVe(convite.enviadoEm))}
                    </span>
                  </span>
                  {convite.situacao === "expirado" ? (
                    <Carimbo linhas={["Expirou"]} tinta="vermelha" size="sm" semente={convite.id} />
                  ) : (
                    <span />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside
        className={cn(
          "border-l bg-card px-6 py-8 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto",
          vista === "lista" ? "max-lg:hidden" : "max-lg:border-0 max-lg:px-4 max-lg:py-6",
        )}
      >
        {vista === "convidar" ? (
          <>
            <CabecalhoDoCelular>
              <Link {...lista} aria-label="Cancelar" className={botaoDoCabecalho}>
                <XIcon />
              </Link>
              <span className="truncate font-[650]">Convidar</span>
            </CabecalhoDoCelular>
            <FormularioDeConvite
              casa={casa}
              onEnviado={(convite) =>
                voltarParaALista({ texto: `Convite enviado para ${convite.email}.` })
              }
            />
          </>
        ) : escolhido ? (
          <>
            <CabecalhoDoCelular>
              <Link {...lista} aria-label="Voltar para os Convites" className={botaoDoCabecalho}>
                <ArrowLeftIcon />
              </Link>
              <span className="truncate font-[650]">Convite</span>
            </CabecalhoDoCelular>
            <DetalheDoConvite
              key={escolhido.id}
              casaId={casa.id}
              convite={escolhido}
              aviso={avisoDaVista}
              onReenviado={(reenviado) =>
                setAviso({
                  vista: reenviado.id,
                  texto: `Link novo enviado para ${reenviado.email}. O anterior deixou de valer.`,
                })
              }
              onCancelado={() =>
                voltarParaALista({ texto: `Convite de ${escolhido.email} cancelado.` })
              }
              onForaDaLista={() =>
                voltarParaALista({
                  texto: "Este Convite não está mais aberto: foi aceito ou cancelado.",
                  falha: true,
                })
              }
            />
          </>
        ) : (
          <p className="text-meta text-muted-foreground">
            {convites.length === 0
              ? `Quem você convida recebe um link por e-mail, que vale ${diasDeValidadeDoConvite} dias. Ao aceitar, a pessoa vira Membro da Casa.`
              : "Escolha um Convite para reenviar ou cancelar."}
          </p>
        )}
      </aside>
    </div>
  );
}

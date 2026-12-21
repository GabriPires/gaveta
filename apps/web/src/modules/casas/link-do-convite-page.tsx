import {
  type CadastroPeloConvite,
  type ConviteDoLink,
  cadastroPeloConviteSchema,
  codigosDoAcesso,
  codigosDosConvites,
  diasDeValidadeDoConvite,
  entradaSchema,
  type Sessao,
  tamanhoDaSenha,
} from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useForm } from "react-hook-form";
import { motivoDaRecusa } from "@/api/client";
import { Carimbo, type CarimboProps } from "@/components/carimbo";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataDeQuemVe, dataDoCarimbo } from "@/lib/datas";
import { sessaoQueryOptions } from "@/modules/acesso/hooks/use-sessao";
import {
  conviteDoLinkQueryOptions,
  type PedidoDeAceite,
  useAceitarPeloLink,
  useSairDoLink,
} from "@/modules/casas/hooks/use-link-do-convite";

/** O que a tela pede, pelo Convite e pela sessão deste navegador. */
type Estado =
  | "criar-acesso"
  | "entrar"
  | "aceitar"
  | "outro-email"
  | "expirado"
  | "cancelado"
  | "aceito";

function estadoDoLink(convite: ConviteDoLink, sessao: Sessao | null): Estado {
  if (convite.situacao !== "pendente") return convite.situacao;
  if (sessao) {
    const mesmoEmail = sessao.usuario.email.toLowerCase() === convite.email.toLowerCase();
    return mesmoEmail ? "aceitar" : "outro-email";
  }
  return convite.temAcesso ? "entrar" : "criar-acesso";
}

/** Enquanto o aceite anda, a tela fica no passo em que a pessoa estava. */
const estadoDoPedido: Record<PedidoDeAceite["passo"], Estado> = {
  criar: "criar-acesso",
  entrar: "entrar",
  aceitar: "aceitar",
};

const cabecalhos: Record<"criar-acesso" | "entrar" | "aceitar" | "outro-email", [string, string]> =
  {
    "criar-acesso": ["Crie o seu acesso", "Você ainda não tem acesso ao Gaveta."],
    entrar: ["Entre para aceitar", "Você já tem acesso ao Gaveta com este e-mail."],
    aceitar: ["Aceite o Convite", "Ao aceitar, você vira Membro da Casa."],
    "outro-email": [
      "Entre com o e-mail do Convite",
      "O Convite vale só para o e-mail que o recebeu.",
    ],
  };

/**
 * Por que o aceite parou. Sem mensagem quando o próprio Convite mudou (expirou,
 * foi cancelado, aceito ou reenviado): a tela já mostra como ele está agora.
 */
function mensagemDaRecusa(motivo: string, email: string): string | null {
  switch (motivo) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Senha incorreta.";
    case "EMAIL_NOT_VERIFIED":
      return `Confirme o seu e-mail antes de entrar: mandamos um link para ${email}. Depois, abra este Convite de novo.`;
    case "MUITAS_TENTATIVAS":
      return "Muitas tentativas. Espere alguns minutos e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
    case codigosDosConvites.conviteNaoEncontrado:
    case codigosDosConvites.conviteExpirado:
    case codigosDosConvites.conviteCancelado:
    case codigosDosConvites.conviteAceito:
    case codigosDosConvites.conviteDeOutroEmail:
    case codigosDoAcesso.cadastroSoPorConvite:
      return null;
    default:
      // O Better Auth recusa o cadastro de um e-mail que já tem acesso.
      if (motivo.startsWith("USER_ALREADY_EXISTS")) {
        return "Este e-mail já tem acesso ao Gaveta. Entre com a sua senha.";
      }
      return "Não foi possível aceitar o Convite. Tente de novo.";
  }
}

function carimboDaCarta(convite: ConviteDoLink): Pick<CarimboProps, "linhas" | "tinta"> {
  const prazo = dataDoCarimbo(dataDeQuemVe(convite.expiraEm));
  switch (convite.situacao) {
    case "pendente":
      return { linhas: ["Vale até", prazo], tinta: "violeta" };
    case "expirado":
      return { linhas: ["Expirou", prazo], tinta: "vermelha" };
    case "cancelado":
      return { linhas: ["Cancelado"], tinta: "cinza" };
    case "aceito":
      return { linhas: ["Aceito"], tinta: "violeta" };
  }
}

/** O Convite no papel pardo, carimbado com o prazo ou com o motivo de não valer mais. */
function CartaDoConvite({ convite }: { convite: ConviteDoLink }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-[1.2rem] leading-snug font-[680] lg:text-headline">
        {convite.convidadoPor.nome} convidou você para a Casa “{convite.casa.nome}” no Gaveta.
      </p>
      <p className="hidden text-sidebar-foreground/80 lg:block">
        Na Casa, quem mora junto reúne as notas fiscais, as Garantias e as Contas, com quem
        cadastrou e quando.
      </p>
      {/* O Convite do link não tem id na resposta: o carimbo sai do próprio texto. */}
      <Carimbo {...carimboDaCarta(convite)} />
    </div>
  );
}

function FimDoConvite({
  titulo,
  children,
  abrir,
}: {
  titulo: string;
  children: React.ReactNode;
  /** O Convite já foi aceito: a Casa está no Gaveta da pessoa. */
  abrir?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <TituloDoEnvelope>{titulo}</TituloDoEnvelope>
      <p className="text-muted-foreground">{children}</p>
      {abrir ? (
        <Link to="/" className={cn(buttonVariants({ size: "lg" }), "mt-2 h-10 w-full")}>
          Abrir o Gaveta
        </Link>
      ) : (
        <p className="text-meta">
          <Link to="/" className={linkDoEnvelope}>
            Ir para o Gaveta
          </Link>
        </p>
      )}
    </div>
  );
}

function LinkInvalido() {
  return (
    <EnvelopeAberto>
      <FimDoConvite titulo="Este link não vale">
        Ele está incompleto, ou o Convite foi reenviado e um link mais novo chegou ao seu e-mail.
        Abra o e-mail mais recente.
      </FimDoConvite>
    </EnvelopeAberto>
  );
}

function EmailDoConvite({ email }: { email: string }) {
  return (
    <Field>
      <FieldLabel htmlFor="convite-email">E-mail</FieldLabel>
      <Input
        id="convite-email"
        type="email"
        autoComplete="username"
        className="h-10 bg-muted"
        value={email}
        readOnly
      />
      <FieldDescription>O do Convite. Para usar outro, peça um Convite para ele.</FieldDescription>
    </Field>
  );
}

function CriarAcesso({
  email,
  ocupado,
  onCriar,
}: {
  email: string;
  ocupado: boolean;
  onCriar: (cadastro: CadastroPeloConvite) => void;
}) {
  const form = useForm({
    resolver: zodResolver(cadastroPeloConviteSchema),
    defaultValues: { nome: "", senha: "" },
  });
  const { errors } = form.formState;
  return (
    <form className="flex flex-col gap-6" onSubmit={form.handleSubmit(onCriar)} noValidate>
      <FieldGroup>
        <EmailDoConvite email={email} />
        <Field data-invalid={errors.nome ? true : undefined}>
          <FieldLabel htmlFor="convite-nome">Nome</FieldLabel>
          <Input
            id="convite-nome"
            autoComplete="name"
            className="h-10"
            aria-invalid={errors.nome ? true : undefined}
            {...form.register("nome")}
          />
          <FieldError errors={[errors.nome]} />
        </Field>
        <Field data-invalid={errors.senha ? true : undefined}>
          <FieldLabel htmlFor="convite-senha">Senha</FieldLabel>
          <Input
            id="convite-senha"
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
      <Button type="submit" size="lg" className="h-10 w-full" disabled={ocupado}>
        {ocupado ? "Criando o acesso…" : "Criar acesso e entrar na Casa"}
      </Button>
    </form>
  );
}

const senhaSchema = entradaSchema.pick({ senha: true });

function Entrar({
  email,
  ocupado,
  onEntrar,
}: {
  email: string;
  ocupado: boolean;
  onEntrar: (senha: string) => void;
}) {
  const form = useForm({ resolver: zodResolver(senhaSchema), defaultValues: { senha: "" } });
  const { errors } = form.formState;
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={form.handleSubmit(({ senha }) => onEntrar(senha))}
      noValidate
    >
      <FieldGroup>
        <EmailDoConvite email={email} />
        <Field data-invalid={errors.senha ? true : undefined}>
          <FieldLabel htmlFor="convite-senha">Senha</FieldLabel>
          <Input
            id="convite-senha"
            type="password"
            autoComplete="current-password"
            className="h-10"
            aria-invalid={errors.senha ? true : undefined}
            {...form.register("senha")}
          />
          <FieldError errors={[errors.senha]} />
        </Field>
      </FieldGroup>
      <Button type="submit" size="lg" className="h-10 w-full" disabled={ocupado}>
        {ocupado ? "Entrando…" : "Entrar e aceitar"}
      </Button>
    </form>
  );
}

function ConviteEncontrado({ token, convite }: { token: string; convite: ConviteDoLink }) {
  const { data: sessao } = useSuspenseQuery(sessaoQueryOptions);
  const aceitar = useAceitarPeloLink(token, convite.email);
  const sairDoLink = useSairDoLink();

  const emAndamento = aceitar.isPending || aceitar.isSuccess ? aceitar.variables?.passo : undefined;
  const estado = emAndamento ? estadoDoPedido[emAndamento] : estadoDoLink(convite, sessao);
  const ocupado = aceitar.isPending || aceitar.isSuccess;
  const falha = aceitar.isError
    ? mensagemDaRecusa(motivoDaRecusa(aceitar.error), convite.email)
    : sairDoLink.isError
      ? "Não foi possível sair. Tente de novo."
      : null;

  const carta = <CartaDoConvite convite={convite} />;
  const quemConvidou = convite.convidadoPor.nome;

  if (estado === "expirado") {
    return (
      <EnvelopeAberto carta={carta}>
        <FimDoConvite titulo="Este Convite expirou">
          Os Convites valem {diasDeValidadeDoConvite} dias. Peça a {quemConvidou} para reenviar: o
          link novo chega no seu e-mail.
        </FimDoConvite>
      </EnvelopeAberto>
    );
  }
  if (estado === "cancelado") {
    return (
      <EnvelopeAberto carta={carta}>
        <FimDoConvite titulo="Este Convite foi cancelado">
          Quem administra a Casa cancelou o Convite. Se foi engano, peça a {quemConvidou} um novo.
        </FimDoConvite>
      </EnvelopeAberto>
    );
  }
  if (estado === "aceito") {
    return (
      <EnvelopeAberto carta={carta}>
        <FimDoConvite titulo="Este Convite já foi aceito" abrir>
          A Casa já está entre as suas.
        </FimDoConvite>
      </EnvelopeAberto>
    );
  }

  const [titulo, subtitulo] = cabecalhos[estado];
  return (
    <EnvelopeAberto carta={carta}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <TituloDoEnvelope>{titulo}</TituloDoEnvelope>
          <p className="text-meta text-muted-foreground">{subtitulo}</p>
        </div>
        {falha && (
          <p role="alert" className="text-meta text-destructive">
            {falha}
          </p>
        )}
        {estado === "criar-acesso" && (
          <CriarAcesso
            email={convite.email}
            ocupado={ocupado}
            onCriar={(cadastro) => aceitar.mutate({ passo: "criar", ...cadastro })}
          />
        )}
        {estado === "entrar" && (
          <Entrar
            email={convite.email}
            ocupado={ocupado}
            onEntrar={(senha) => aceitar.mutate({ passo: "entrar", senha })}
          />
        )}
        {estado === "aceitar" && (
          <div className="flex flex-col gap-4">
            <p>
              Você entrou como <strong className="font-semibold">{convite.email}</strong>.
            </p>
            <Button
              size="lg"
              className="h-10 w-full"
              disabled={ocupado}
              onClick={() => aceitar.mutate({ passo: "aceitar" })}
            >
              {ocupado ? "Aceitando…" : "Aceitar o Convite"}
            </Button>
          </div>
        )}
        {estado === "outro-email" && sessao && (
          <div className="flex flex-col gap-4">
            <p className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
              Este Convite é para <strong className="font-semibold">{convite.email}</strong>, e você
              entrou como <strong className="font-semibold">{sessao.usuario.email}</strong>.
            </p>
            <Button
              size="lg"
              variant="outline"
              className="h-10 w-full"
              disabled={sairDoLink.isPending}
              onClick={() => sairDoLink.mutate()}
            >
              {sairDoLink.isPending ? "Saindo…" : `Sair e entrar com ${convite.email}`}
            </Button>
          </div>
        )}
      </div>
    </EnvelopeAberto>
  );
}

function ConviteDoToken({ token }: { token: string }) {
  const { data: convite } = useSuspenseQuery(conviteDoLinkQueryOptions(token));
  return convite ? <ConviteEncontrado token={token} convite={convite} /> : <LinkInvalido />;
}

/**
 * Onde o link do e-mail do Convite abre (a variante B do ticket #8, "A carta no
 * pardo"). O pardo mostra o Convite; o papel, o que falta para aceitá-lo: criar
 * o acesso, entrar, aceitar com a sessão aberta ou sair da sessão de outro e-mail.
 */
export function LinkDoConvitePage({ token }: { token?: string }) {
  return token ? <ConviteDoToken token={token} /> : <LinkInvalido />;
}

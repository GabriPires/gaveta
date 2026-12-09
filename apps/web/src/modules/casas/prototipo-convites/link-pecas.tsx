// PROTÓTIPO (ticket #8): as peças da tela do link do Convite que as três variantes usam: os
// formulários de cada estado e as mensagens do Convite que não vale mais.
import { Carimbo, type Tinta } from "@/components/carimbo";
import { linkDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { conviteDoLink, type TelaDoLink } from "@/modules/casas/prototipo-convites/dados";

function EmailDoConvite() {
  return (
    <Field>
      <FieldLabel htmlFor="link-email">E-mail</FieldLabel>
      <Input id="link-email" className="h-10" value={conviteDoLink.email} readOnly disabled />
      <FieldDescription>O do Convite. Para usar outro, peça um Convite para ele.</FieldDescription>
    </Field>
  );
}

export function CriarAcesso({ botao = "Criar acesso e entrar na Casa" }: { botao?: string }) {
  return (
    <form className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <EmailDoConvite />
        <Field>
          <FieldLabel htmlFor="link-nome">Nome</FieldLabel>
          <Input id="link-nome" className="h-10" autoComplete="name" />
        </Field>
        <Field>
          <FieldLabel htmlFor="link-senha">Senha</FieldLabel>
          <Input id="link-senha" type="password" className="h-10" autoComplete="new-password" />
          <FieldDescription>8 caracteres ou mais.</FieldDescription>
        </Field>
      </FieldGroup>
      <Button type="submit" size="lg" className="h-10 w-full">
        {botao}
      </Button>
    </form>
  );
}

export function Entrar({ botao = "Entrar e aceitar" }: { botao?: string }) {
  return (
    <form className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <EmailDoConvite />
        <Field>
          <FieldLabel htmlFor="link-senha">Senha</FieldLabel>
          <Input id="link-senha" type="password" className="h-10" autoComplete="current-password" />
        </Field>
      </FieldGroup>
      <Button type="submit" size="lg" className="h-10 w-full">
        {botao}
      </Button>
    </form>
  );
}

export function Aceitar() {
  return (
    <div className="flex flex-col gap-4">
      <p>
        Você entrou como <strong className="font-semibold">{conviteDoLink.email}</strong>.
      </p>
      <Button size="lg" className="h-10 w-full">
        Aceitar o Convite
      </Button>
    </div>
  );
}

export function OutroEmail() {
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
        Este Convite é para <strong className="font-semibold">{conviteDoLink.email}</strong>, e você
        entrou como <strong className="font-semibold">carla@exemplo.com</strong>.
      </p>
      <Button size="lg" variant="outline" className="h-10 w-full">
        Sair e entrar com {conviteDoLink.email}
      </Button>
    </div>
  );
}

/** O Convite que não vale mais: o carimbo (quando há), o título, o porquê e o que fazer. */
export const fins: Record<
  Extract<TelaDoLink, "expirado" | "cancelado" | "aceito" | "invalido">,
  {
    carimbo?: { linhas: [string, ...string[]]; tinta: Tinta };
    titulo: string;
    texto: string;
    acao?: string;
  }
> = {
  expirado: {
    carimbo: { linhas: ["Expirou", "18 MAR 2026"], tinta: "vermelha" },
    titulo: "Este Convite expirou",
    texto: `Os Convites valem 7 dias. Peça a ${conviteDoLink.convidadoPor} para reenviar: o link novo chega no seu e-mail.`,
  },
  cancelado: {
    titulo: "Este Convite foi cancelado",
    texto: `Quem administra a Casa cancelou o Convite. Se foi engano, peça a ${conviteDoLink.convidadoPor} um novo.`,
  },
  aceito: {
    carimbo: { linhas: ["Aceito", "12 MAR 2026"], tinta: "violeta" },
    titulo: "Este Convite já foi aceito",
    texto: "A Casa já está entre as suas. Entre no Gaveta para abri-la.",
    acao: "Entrar",
  },
  invalido: {
    titulo: "Este link não vale",
    texto:
      "Ele está incompleto, ou o Convite foi reenviado e um link mais novo chegou ao seu e-mail. Abra o e-mail mais recente.",
  },
};

export function FimDoConvite({
  tela,
  semCarimbo,
}: {
  tela: keyof typeof fins;
  semCarimbo?: boolean;
}) {
  const fim = fins[tela];
  return (
    <div className="flex flex-col items-start gap-4">
      {fim.carimbo && !semCarimbo && (
        <Carimbo linhas={fim.carimbo.linhas} tinta={fim.carimbo.tinta} size="lg" semente={tela} />
      )}
      <h1 className="text-display max-lg:text-[1.75rem]">{fim.titulo}</h1>
      <p className="text-muted-foreground">{fim.texto}</p>
      {fim.acao ? (
        <Button size="lg" className="mt-2 h-10 w-full">
          {fim.acao}
        </Button>
      ) : (
        <p className="text-meta">
          <span className={linkDoEnvelope}>Ir para a entrada do Gaveta</span>
        </p>
      )}
    </div>
  );
}

export function ehFim(tela: TelaDoLink): tela is keyof typeof fins {
  return tela in fins;
}

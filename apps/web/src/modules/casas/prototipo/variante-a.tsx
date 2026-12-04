// PROTÓTIPO (ticket #7), variante A, "Menu da casca": o seletor abre um menu ancorado nele, na
// lateral e no cabeçalho. Criar uma Casa leva para uma tela própria no "Envelope aberto" das telas
// de acesso, tanto a primeira quanto as seguintes.
import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AcessoLayout, linkDoAcesso } from "@/modules/acesso/components/acesso-layout";
import { Casca, PainelDaCasa } from "@/modules/casas/prototipo/casca";
import { atual, casas, type Tela } from "@/modules/casas/prototipo/dados";

function MenuDeCasas({ className }: { className?: string }) {
  return (
    <div
      role="menu"
      className={cn(
        "flex flex-col rounded-md bg-popover p-1 text-popover-foreground ring-1 ring-foreground/10",
        className,
      )}
    >
      {casas.map((casa) => (
        <button
          key={casa.id}
          type="button"
          role="menuitemradio"
          aria-checked={casa.id === atual.id}
          className="flex min-h-11 items-center gap-3 rounded-sm px-2.5 py-1.5 text-left hover:bg-accent hover:text-accent-foreground"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-[620]">{casa.nome}</span>
            <span className="text-[0.8rem] text-muted-foreground">{casa.papel}</span>
          </span>
          {casa.id === atual.id && <CheckIcon className="size-4 text-primary" />}
        </button>
      ))}
      <div className="-mx-1 my-1 h-px bg-border" />
      <a
        href="?variant=A&tela=nova"
        role="menuitem"
        className="flex min-h-10 items-center gap-2 rounded-sm px-2.5 font-[560] text-primary hover:bg-accent"
      >
        <PlusIcon className="size-4" />
        Nova Casa
      </a>
    </div>
  );
}

function Seletor({
  aberto,
  onToggle,
  className,
}: {
  aberto: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={aberto}
      onClick={onToggle}
      className={cn(
        "-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-left font-[650] hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent",
        className,
      )}
    >
      <span className="truncate">{atual.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

function CriarCasa({ primeira }: { primeira: boolean }) {
  const [erro, setErro] = useState(false);
  return (
    <AcessoLayout>
      <form
        className="flex flex-col gap-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const nome = new FormData(event.currentTarget).get("nome");
          setErro(String(nome ?? "").trim() === "");
        }}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">
            {primeira ? "Crie a sua Casa" : "Nova Casa"}
          </h1>
          <p className="text-meta text-muted-foreground">
            A Casa reúne os Bens, as Compras e as Contas de um imóvel. Você vira o Administrador
            dela e, depois, convida quem mora com você.
          </p>
        </div>
        <FieldGroup>
          <Field data-invalid={erro || undefined}>
            <FieldLabel htmlFor="a-nome">Nome da Casa</FieldLabel>
            <Input id="a-nome" name="nome" className="h-10" aria-invalid={erro || undefined} />
            {erro ? (
              <FieldError>Informe o nome da Casa.</FieldError>
            ) : (
              <FieldDescription>Como vocês chamam o imóvel, como “Casa da Praia”.</FieldDescription>
            )}
          </Field>
        </FieldGroup>
        <Button type="submit" size="lg" className="h-10 w-full">
          Criar Casa
        </Button>
        {primeira ? (
          <p className="text-meta text-muted-foreground">
            Alguém convidou você para uma Casa? Abra o link do Convite no seu e-mail.{" "}
            <a href="#sair" className={linkDoAcesso}>
              Sair
            </a>
          </p>
        ) : (
          <p className="text-meta text-muted-foreground">
            <a href="?variant=A&tela=seletor" className={linkDoAcesso}>
              Voltar para {atual.nome}
            </a>
          </p>
        )}
      </form>
    </AcessoLayout>
  );
}

export function VarianteA({ tela }: { tela: Tela }) {
  const [aberto, setAberto] = useState(tela === "seletor");
  if (tela === "sem-casa" || tela === "nova") return <CriarCasa primeira={tela === "sem-casa"} />;

  const alternar = () => setAberto((valor) => !valor);
  return (
    <Casca
      seletor={
        <div className="relative">
          <Seletor aberto={aberto} onToggle={alternar} className="text-[0.95rem]" />
          {aberto && <MenuDeCasas className="absolute top-full left-0 z-30 mt-1 w-64" />}
        </div>
      }
      seletorCelular={<Seletor aberto={aberto} onToggle={alternar} className="text-[1.05rem]" />}
      desktop={<PainelDaCasa />}
      celular={
        <div className="relative">
          {aberto && <MenuDeCasas className="absolute inset-x-3 top-2 z-30" />}
          <PainelDaCasa celular />
        </div>
      }
    />
  );
}

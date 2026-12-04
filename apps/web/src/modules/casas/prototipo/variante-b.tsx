// PROTÓTIPO (ticket #7), variante B, "Gaveta de Casas": o seletor puxa um painel que sai da lateral
// (no celular, uma folha que sobe do rodapé) com as Casas em linhas altas e o formulário da Casa
// nova ali mesmo, sem trocar de tela. Sem Casa, o app já abre na casca, com o formulário no papel.
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Casca, PainelDaCasa } from "@/modules/casas/prototipo/casca";
import { atual, casas, type Tela } from "@/modules/casas/prototipo/dados";

function FormularioDeCasa({
  id,
  autoFocus,
  rotulo = "Nova Casa",
}: {
  id: string;
  autoFocus?: boolean;
  rotulo?: string;
}) {
  const [erro, setErro] = useState(false);
  return (
    <form
      noValidate
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setErro(String(new FormData(event.currentTarget).get("nome") ?? "").trim() === "");
      }}
    >
      <Field data-invalid={erro || undefined}>
        <FieldLabel htmlFor={id}>{rotulo}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id={id}
            name="nome"
            placeholder="Nome da Casa"
            autoFocus={autoFocus}
            className="h-10"
            aria-invalid={erro || undefined}
          />
          <Button type="submit" className="h-10 px-4">
            Criar
          </Button>
        </div>
        {erro && <FieldError>Informe o nome da Casa.</FieldError>}
      </Field>
    </form>
  );
}

function ListaDeCasas() {
  return (
    <ul className="flex flex-col border-y bg-card">
      {casas.map((casa) => {
        const ativa = casa.id === atual.id;
        return (
          <li key={casa.id} className="border-b last:border-b-0">
            <button
              type="button"
              aria-current={ativa || undefined}
              className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted aria-[current]:bg-accent"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-[620]">{casa.nome}</span>
                <span className="text-meta text-muted-foreground">{casa.papel}</span>
              </span>
              {ativa && <CheckIcon className="size-4 text-primary" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Gaveta({ onFechar, focarNova }: { onFechar: () => void; focarNova: boolean }) {
  const conteudo = (prefixo: string) => (
    <>
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <h2 className="text-title">Suas Casas</h2>
        <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onFechar}>
          <XIcon />
        </Button>
      </div>
      <ListaDeCasas />
      <div className="px-4 py-5">
        <FormularioDeCasa id={`${prefixo}-nova`} autoFocus={focarNova} />
      </div>
    </>
  );
  return (
    <>
      <button
        type="button"
        aria-label="Fechar"
        onClick={onFechar}
        className="fixed inset-0 z-30 bg-foreground/15"
      />
      {/* Desktop: sai da lateral, por cima do papel. */}
      <div className="fixed top-0 bottom-0 left-[15rem] z-40 hidden w-[22rem] flex-col border-r bg-background lg:flex">
        {conteudo("b-desk")}
      </div>
      {/* Celular: sobe do rodapé. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex max-h-[85svh] flex-col overflow-y-auto rounded-t-md bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border" />
        {conteudo("b-cel")}
      </div>
    </>
  );
}

function Seletor({ onAbrir, className }: { onAbrir: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-left font-[650] hover:bg-sidebar-accent ${className ?? ""}`}
    >
      <span className="truncate">{atual.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

function PrimeiraCasa({ celular }: { celular?: boolean }) {
  return (
    <div
      className={
        celular ? "flex flex-col gap-6 px-4 py-6" : "flex max-w-md flex-col gap-6 px-10 py-8"
      }
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-display max-lg:text-[1.75rem]">Crie a sua Casa</h1>
        <p className="text-meta text-muted-foreground">
          A Casa reúne os Bens, as Compras e as Contas de um imóvel. Você vira o Administrador dela
          e, depois, convida quem mora com você.
        </p>
      </div>
      <div className="rounded-[0.2rem] bg-card p-4 ring-1 ring-foreground/10">
        <FormularioDeCasa
          id={celular ? "b-cel-primeira" : "b-desk-primeira"}
          rotulo="Nome da Casa"
        />
      </div>
      <FieldDescription>
        Alguém convidou você para uma Casa? Abra o link do Convite no seu e-mail.
      </FieldDescription>
    </div>
  );
}

export function VarianteB({ tela }: { tela: Tela }) {
  const [aberta, setAberta] = useState(tela === "seletor" || tela === "nova");
  if (tela === "sem-casa") {
    return <Casca semNavegacao desktop={<PrimeiraCasa />} celular={<PrimeiraCasa celular />} />;
  }
  return (
    <Casca
      seletor={<Seletor onAbrir={() => setAberta(true)} className="text-[0.95rem]" />}
      seletorCelular={<Seletor onAbrir={() => setAberta(true)} className="text-[1.05rem]" />}
      desktop={<PainelDaCasa />}
      celular={<PainelDaCasa celular />}
      sobreposto={
        aberta && <Gaveta onFechar={() => setAberta(false)} focarNova={tela === "nova"} />
      }
    />
  );
}

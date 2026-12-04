// PROTÓTIPO (ticket #7), variante C, "Livro de Casas": trocar de Casa é uma página própria, "Suas
// Casas", uma folha como livro de registro: uma linha por Casa e, no pé, a próxima linha em branco,
// que é onde se cria a Casa nova. O seletor da casca só leva até ela. Sem Casa, o livro abre vazio.
import { cn } from "cn";
import { ArrowLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Casca, PainelDaCasa } from "@/modules/casas/prototipo/casca";
import { atual, casas, type Tela } from "@/modules/casas/prototipo/dados";

function LinhaNova({
  id,
  primeira,
  autoFocus,
}: {
  id: string;
  primeira: boolean;
  autoFocus?: boolean;
}) {
  const [erro, setErro] = useState(false);
  return (
    <form
      noValidate
      className="flex flex-col gap-1.5 px-4 py-3"
      onSubmit={(event) => {
        event.preventDefault();
        setErro(String(new FormData(event.currentTarget).get("nome") ?? "").trim() === "");
      }}
    >
      <label htmlFor={id} className="text-label text-muted-foreground">
        {primeira ? "Nome da sua primeira Casa" : "Nova Casa"}
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          name="nome"
          autoFocus={autoFocus}
          className="h-10"
          aria-invalid={erro || undefined}
        />
        <Button type="submit" className="h-10 px-4">
          Criar Casa
        </Button>
      </div>
      {erro && <FieldError>Informe o nome da Casa.</FieldError>}
    </form>
  );
}

function Livro({
  celular,
  vazio,
  focarNova,
}: {
  celular?: boolean;
  vazio: boolean;
  focarNova: boolean;
}) {
  const prefixo = celular ? "c-cel" : "c-desk";
  return (
    <div className="overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-foreground/10">
      {!celular && !vazio && (
        <div className="grid grid-cols-[1fr_10rem_6rem] border-b px-4 py-2 text-label text-muted-foreground">
          <span>Casa</span>
          <span>Seu papel</span>
          <span />
        </div>
      )}
      {!vazio &&
        casas.map((casa) => {
          const ativa = casa.id === atual.id;
          return (
            <a
              key={casa.id}
              href="?variant=C&tela=seletor"
              aria-current={ativa || undefined}
              className={cn(
                "border-b hover:bg-muted aria-[current]:bg-accent",
                celular
                  ? "flex min-h-14 items-center gap-3 px-4 py-2.5"
                  : "grid grid-cols-[1fr_10rem_6rem] items-center px-4 py-2.5",
              )}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-[620]">{casa.nome}</span>
                {ativa && <span className="text-meta text-muted-foreground">aberta agora</span>}
                {celular && !ativa && (
                  <span className="text-meta text-muted-foreground">{casa.papel}</span>
                )}
              </span>
              {celular ? (
                <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" />
              ) : (
                <>
                  <span className="text-muted-foreground">{casa.papel}</span>
                  <span className="justify-self-end font-[560] text-primary">
                    {ativa ? "" : "Abrir"}
                  </span>
                </>
              )}
            </a>
          );
        })}
      {vazio && (
        <p className="border-b px-4 py-3 text-meta text-muted-foreground">
          Você ainda não participa de nenhuma Casa.
        </p>
      )}
      <LinhaNova id={`${prefixo}-nova`} primeira={vazio} autoFocus={focarNova} />
    </div>
  );
}

function SuasCasas({
  celular,
  vazio,
  focarNova,
}: {
  celular?: boolean;
  vazio: boolean;
  focarNova: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-6", celular ? "px-4 py-6" : "max-w-3xl px-10 py-8")}>
      <div className="flex flex-col gap-1">
        <h1 className="text-display max-lg:text-[1.75rem]">
          {vazio ? "Crie a sua Casa" : "Suas Casas"}
        </h1>
        <p className="text-meta text-muted-foreground">
          {vazio
            ? "A Casa reúne os Bens, as Compras e as Contas de um imóvel. Você vira o Administrador dela e, depois, convida quem mora com você."
            : "O Gaveta abre sempre na última Casa que você usou."}
        </p>
      </div>
      <Livro celular={celular} vazio={vazio} focarNova={focarNova} />
      {vazio && (
        <p className="text-meta text-muted-foreground">
          Alguém convidou você para uma Casa? Abra o link do Convite no seu e-mail.
        </p>
      )}
    </div>
  );
}

function SeletorDaLateral() {
  return (
    <a
      href="?variant=C&tela=seletor"
      className="-mx-2 flex flex-col rounded-sm px-2 py-1 hover:bg-sidebar-accent"
    >
      <span className="truncate text-[0.95rem] font-[650]">{atual.nome}</span>
      <span className="text-[0.8rem] opacity-80">Trocar de Casa</span>
    </a>
  );
}

export function VarianteC({ tela }: { tela: Tela }) {
  const vazio = tela === "sem-casa";
  if (tela === "painel") {
    return (
      <Casca
        seletor={<SeletorDaLateral />}
        seletorCelular={
          <a href="?variant=C&tela=seletor" className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[1.05rem] font-[650]">{atual.nome}</span>
            <span className="text-[0.75rem] opacity-80">Trocar de Casa</span>
          </a>
        }
        desktop={<PainelDaCasa />}
        celular={<PainelDaCasa celular />}
      />
    );
  }
  return (
    <Casca
      semNavegacao={vazio}
      painelAtivo={false}
      seletor={vazio ? undefined : <SeletorDaLateral />}
      cabecalhoCelular={
        vazio ? undefined : (
          <div className="flex h-14 items-center gap-2 px-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Voltar para ${atual.nome}`}
              className="hover:bg-sidebar-accent"
            >
              <ArrowLeftIcon />
            </Button>
            <span className="text-[1.05rem] font-[650]">Suas Casas</span>
          </div>
        )
      }
      desktop={<SuasCasas vazio={vazio} focarNova={tela === "nova"} />}
      celular={<SuasCasas celular vazio={vazio} focarNova={tela === "nova"} />}
    />
  );
}

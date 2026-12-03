// PROTÓTIPO (ticket #4), direção A: a casca do app, em papel pardo.
import { cn } from "cn";
import {
  ChevronsUpDownIcon,
  LayoutListIcon,
  PackageIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { casa, hoje, usuario } from "../dados";
import { datador } from "../formato";
import { Carimbo } from "./carimbo";

export type Secao = "painel" | "bens" | "contas" | "busca";

const secoes: { id: Secao; nome: string; icone: typeof LayoutListIcon }[] = [
  { id: "painel", nome: "Painel", icone: LayoutListIcon },
  { id: "bens", nome: "Bens", icone: PackageIcon },
  { id: "contas", nome: "Contas", icone: ReceiptIcon },
  { id: "busca", nome: "Buscar", icone: SearchIcon },
];

function SeletorDeCasa({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={cn(
        "flex min-w-0 items-center gap-1.5 rounded-sm text-left font-[650] outline-none focus-visible:ring-3 focus-visible:ring-(--kraft-tinta)/40",
        className,
      )}
    >
      <span className="truncate">{casa.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

export function Casca({
  secao,
  celular,
  desktop,
  cabecalhoCelular,
  semBarraInferior,
}: {
  secao: Secao;
  celular: ReactNode;
  desktop: ReactNode;
  cabecalhoCelular?: ReactNode;
  semBarraInferior?: boolean;
}) {
  return (
    <div data-direcao="carimbo" className="min-h-svh bg-background text-foreground">
      {/* Celular */}
      <div className="flex min-h-svh flex-col lg:hidden">
        <header className="sticky top-0 z-10 bg-(--kraft) text-(--kraft-tinta)">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <SeletorDeCasa className="text-[1.05rem]" />
              <Carimbo tinta="violeta" tamanho="pequeno" linhas={[datador(hoje)]} />
            </div>
          )}
        </header>
        <main className={cn("flex-1", semBarraInferior ? "pb-24" : "pb-28")}>{celular}</main>
        {!semBarraInferior && (
          <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)]">
            {secoes.slice(0, 2).map((s) => (
              <ItemDaBarra key={s.id} {...s} ativo={s.id === secao} />
            ))}
            <button
              type="button"
              className="mx-1 my-2 flex flex-col items-center justify-center gap-0.5 rounded-md bg-primary text-[0.75rem] font-[620] text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-primary/90"
            >
              <PlusIcon className="size-5" />
              Registrar
            </button>
            {secoes.slice(2).map((s) => (
              <ItemDaBarra key={s.id} {...s} ativo={s.id === secao} />
            ))}
          </nav>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden min-h-svh grid-cols-[15rem_1fr] lg:grid">
        <aside className="sticky top-0 flex h-svh flex-col gap-6 bg-(--kraft) px-3 py-5 text-(--kraft-tinta)">
          <div className="flex flex-col gap-3 px-2">
            <span className="font-stretch-condensed text-[1.35rem] font-[800] uppercase tracking-[0.12em]">
              Gaveta
            </span>
            <SeletorDeCasa className="text-[0.95rem]" />
          </div>
          <nav className="flex flex-col gap-0.5">
            {secoes.map((s) => (
              <a
                key={s.id}
                href="#prototipo"
                aria-current={s.id === secao ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-[0.95rem] font-[560] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-(--kraft-tinta)/40",
                  s.id === secao
                    ? "-mr-3 bg-background text-foreground"
                    : "hover:bg-(--kraft-escuro)",
                )}
              >
                <s.icone className="size-[1.1rem]" />
                {s.nome}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 px-1">
            <Button className="h-10 justify-start gap-2 px-3">
              <PlusIcon data-icon="inline-start" />
              Nova Compra
            </Button>
            <Button
              variant="outline"
              className="h-10 justify-start gap-2 border-(--kraft-tinta)/25 bg-transparent px-3 hover:bg-(--kraft-escuro)"
            >
              <PlusIcon data-icon="inline-start" />
              Nova Conta
            </Button>
          </div>
          <div className="mt-auto flex items-center justify-between px-2 text-[0.9rem]">
            <span className="flex items-center gap-2 font-[560]">
              <span className="flex size-7 items-center justify-center rounded-full bg-(--kraft-tinta) text-[0.75rem] font-bold text-(--kraft)">
                M
              </span>
              {usuario}
            </span>
            <SettingsIcon className="size-4 text-(--kraft-apagado)" aria-label="Preferências" />
          </div>
        </aside>
        <main className="min-w-0">{desktop}</main>
      </div>
    </div>
  );
}

function ItemDaBarra({
  nome,
  icone: Icone,
  ativo,
}: {
  nome: string;
  icone: typeof LayoutListIcon;
  ativo: boolean;
}) {
  return (
    <a
      href="#prototipo"
      aria-current={ativo ? "page" : undefined}
      className={cn(
        "flex h-16 flex-col items-center justify-center gap-1 text-[0.75rem] font-[560] outline-none focus-visible:bg-muted",
        ativo ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icone className="size-5" />
      {nome}
    </a>
  );
}

/** Título de seção usado nas listas, no celular e no desktop. */
export function TituloDeSecao({
  children,
  acao,
  className,
}: {
  children: ReactNode;
  acao?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-[1.05rem] font-[680]">{children}</h2>
      {acao}
    </div>
  );
}

// PROTÓTIPO (ticket #4), direção B: a casca do app, com a faixa preta da etiqueta.
import { cn } from "cn";
import {
  ChevronsUpDownIcon,
  LayoutListIcon,
  PackageIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { casa } from "../dados";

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
        "flex min-w-0 items-center gap-1.5 text-left font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-white/60",
        className,
      )}
    >
      <span className="truncate">{casa.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 text-white/60" />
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
    <div data-direcao="etiqueta" className="min-h-svh bg-background text-foreground">
      {/* Celular */}
      <div className="flex min-h-svh flex-col lg:hidden">
        <header className="sticky top-0 z-10 bg-(--faixa) text-white">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <SeletorDeCasa className="text-[1.05rem]" />
              <span className="cond text-[0.95rem] font-semibold tracking-[0.06em] text-white/70 uppercase">
                Qui · 03/12
              </span>
            </div>
          )}
        </header>
        <main className={cn("flex-1", semBarraInferior ? "pb-24" : "pb-24")}>{celular}</main>
        {!semBarraInferior && (
          <>
            <button
              type="button"
              aria-label="Registrar"
              className="fixed right-4 bottom-20 z-10 flex size-14 items-center justify-center bg-(--faixa) text-white shadow-[0_8px_18px_-8px_rgb(0_0_0/0.7)] outline-none focus-visible:ring-3 focus-visible:ring-(--nota-d)"
            >
              <PlusIcon className="size-6" />
            </button>
            <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t-2 border-foreground bg-card pb-[env(safe-area-inset-bottom)]">
              {secoes.map((s) => (
                <a
                  key={s.id}
                  href="#prototipo"
                  aria-current={s.id === secao ? "page" : undefined}
                  className={cn(
                    "cond relative flex h-16 flex-col items-center justify-center gap-1 text-[0.82rem] font-semibold tracking-[0.05em] uppercase outline-none",
                    s.id === secao
                      ? "text-foreground before:absolute before:inset-x-5 before:top-0 before:h-1 before:bg-(--nota-d)"
                      : "text-muted-foreground",
                  )}
                >
                  <s.icone className="size-5" />
                  {s.nome}
                </a>
              ))}
            </nav>
          </>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden min-h-svh flex-col lg:flex">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-6 bg-(--faixa) px-6 text-white">
          <span className="cond text-[1.4rem] font-bold tracking-[0.16em] uppercase">Gaveta</span>
          <span className="h-6 w-px bg-white/25" />
          <SeletorDeCasa className="text-[0.95rem]" />
          <nav className="ml-4 flex h-full items-stretch gap-1">
            {secoes.map((s) => (
              <a
                key={s.id}
                href="#prototipo"
                aria-current={s.id === secao ? "page" : undefined}
                className={cn(
                  "cond flex items-center border-b-[3px] px-3 pt-[3px] text-[1rem] font-semibold tracking-[0.06em] uppercase outline-none focus-visible:bg-white/10",
                  s.id === secao
                    ? "border-(--nota-d) text-white"
                    : "border-transparent text-white/65 hover:text-white",
                )}
              >
                {s.nome}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-white/50" />
              <input
                placeholder="Buscar na Casa"
                className="h-9 w-60 bg-white/10 pr-3 pl-8 text-[0.92rem] text-white outline-none placeholder:text-white/50 focus-visible:ring-2 focus-visible:ring-(--nota-d)"
              />
            </div>
            <button
              type="button"
              className="cond flex h-9 items-center gap-1.5 bg-white px-3 text-[0.95rem] font-bold tracking-[0.05em] text-black uppercase outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-(--nota-d)"
            >
              <PlusIcon className="size-4" />
              Registrar
            </button>
            <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-[0.8rem] font-semibold">
              M
            </span>
          </div>
        </header>
        <main className="min-w-0 flex-1">{desktop}</main>
      </div>
    </div>
  );
}

/** Título de seção: caixa alta condensada sobre um fio preto, como na etiqueta. */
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
    <div
      className={cn(
        "flex items-end justify-between gap-3 border-b-2 border-foreground pb-1.5",
        className,
      )}
    >
      <h2 className="cond text-[1.15rem] font-bold tracking-[0.05em] uppercase">{children}</h2>
      {acao}
    </div>
  );
}

export function Titulo({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={cn(
        "cond text-[2.1rem] leading-none font-bold tracking-[0.02em] uppercase",
        className,
      )}
    >
      {children}
    </h1>
  );
}

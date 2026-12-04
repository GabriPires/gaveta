// PROTÓTIPO (ticket #7): a casca do app (DESIGN.md), com o que existe neste ticket: a marca, o
// seletor de Casa, o Painel e o Usuário com Sair. As outras seções chegam com os seus tickets.
import { cn } from "cn";
import { LayoutListIcon, LogOutIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Carimbo } from "@/components/carimbo";
import { Datador, dataDoCarimbo } from "@/components/datador";
import { atual, usuario } from "@/modules/casas/prototipo/dados";

export function Marca() {
  return (
    <span className="text-[1.35rem] font-[800] tracking-[0.12em] uppercase font-stretch-condensed">
      Gaveta
    </span>
  );
}

export function Casca({
  seletor,
  seletorCelular,
  cabecalhoCelular,
  desktop,
  celular,
  semNavegacao,
  painelAtivo = true,
  sobreposto,
}: {
  /** O seletor de Casa na lateral; sem ele, a lateral mostra só a marca. */
  seletor?: ReactNode;
  seletorCelular?: ReactNode;
  /** Troca o cabeçalho pardo do celular inteiro. */
  cabecalhoCelular?: ReactNode;
  desktop: ReactNode;
  celular: ReactNode;
  semNavegacao?: boolean;
  /** Falso quando a tela aberta não é o Painel. */
  painelAtivo?: boolean;
  /** O que abre por cima da tela (menu, painel, folha). */
  sobreposto?: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="flex min-h-svh flex-col lg:hidden">
        <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              {seletorCelular ?? <Marca />}
              <Datador />
            </div>
          )}
        </header>
        <main className="flex-1">{celular}</main>
      </div>

      <div className="hidden min-h-svh grid-cols-[15rem_1fr] lg:grid">
        <aside className="sticky top-0 z-20 flex h-svh flex-col gap-6 bg-sidebar px-3 py-5 text-sidebar-foreground">
          <div className="flex flex-col gap-3 px-2">
            <Marca />
            {seletor}
          </div>
          {!semNavegacao && (
            <nav className="flex flex-col gap-0.5">
              <a
                href="?variant=C&tela=painel"
                aria-current={painelAtivo ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-[0.95rem] font-[560]",
                  painelAtivo ? "-mr-3 bg-background text-foreground" : "hover:bg-sidebar-accent",
                )}
              >
                <LayoutListIcon className="size-[1.1rem]" />
                Painel
              </a>
            </nav>
          )}
          <div className="mt-auto flex items-center justify-between gap-2 px-2 text-[0.9rem]">
            <span className="flex min-w-0 items-center gap-2 font-[560]">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar">
                {usuario.nome[0]}
              </span>
              <span className="truncate">{usuario.nome}</span>
            </span>
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-sm hover:bg-sidebar-accent"
              aria-label="Sair"
            >
              <LogOutIcon className="size-4 opacity-70" />
            </button>
          </div>
        </aside>
        <main className="min-w-0">{desktop}</main>
      </div>
      {sobreposto}
    </div>
  );
}

/** O Painel da Casa neste ticket: o título, o carimbo de hoje e o aviso de que as Pendências vêm depois. */
export function PainelDaCasa({ celular }: { celular?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-6", celular ? "px-4 py-6" : "px-10 py-8")}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Painel</h1>
          <p className="text-meta text-muted-foreground">{atual.nome}</p>
        </div>
        {!celular && <Carimbo linhas={["Hoje", dataDoCarimbo(new Date())]} />}
      </div>
      <p className="max-w-prose rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
        As Pendências da Casa aparecem aqui quando houver Contas e Garantias cadastradas.
      </p>
    </div>
  );
}

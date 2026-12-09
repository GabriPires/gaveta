// PROTÓTIPO (ticket #8): a casca da Casa (DESIGN.md) com dados fictícios, para as variantes
// mostrarem onde os Convites moram. Cópia simplificada de CasaLayout, sem API.
import { cn } from "cn";
import { ChevronsUpDownIcon, LayoutListIcon, LogOutIcon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { administradora, casa } from "@/modules/casas/prototipo-convites/dados";

export interface ItemDaLateral {
  nome: string;
  icone: LucideIcon;
  ativo?: boolean;
}

export function SeletorFicticio({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-left text-[1.05rem] font-[650] hover:bg-sidebar-accent lg:text-[0.95rem]"
    >
      <span className="truncate">{casa.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

export function CascaDaCasa({
  itens = [],
  painelAtivo,
  onSeletor,
  cabecalhoCelular,
  rodapeCelular,
  children,
  sobreposto,
}: {
  /** As seções além do Painel. */
  itens?: ItemDaLateral[];
  painelAtivo?: boolean;
  onSeletor?: () => void;
  /** Troca o cabeçalho pardo do celular. */
  cabecalhoCelular?: ReactNode;
  /** Fixo no pé, só no celular. */
  rodapeCelular?: ReactNode;
  children: ReactNode;
  /** O que abre por cima (menu, diálogo, folha). */
  sobreposto?: ReactNode;
}) {
  const todos: ItemDaLateral[] = [
    { nome: "Painel", icone: LayoutListIcon, ativo: painelAtivo },
    ...itens,
  ];
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground lg:flex lg:h-svh lg:flex-col lg:gap-6 lg:px-3 lg:py-5">
        <div className="lg:hidden">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <SeletorFicticio onClick={onSeletor} />
              <Datador hoje={casa.hoje} />
            </div>
          )}
        </div>
        <div className="hidden flex-col items-start gap-3 px-2 lg:flex">
          <Marca />
          <SeletorFicticio onClick={onSeletor} />
        </div>
        <nav className="hidden flex-col gap-0.5 lg:flex">
          {todos.map(({ nome, icone: Icone, ativo }) => (
            <span
              key={nome}
              className={cn(
                "flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-[0.95rem] font-[560]",
                ativo ? "-mr-3 bg-background text-foreground" : "hover:bg-sidebar-accent",
              )}
            >
              <Icone className="size-[1.1rem]" />
              {nome}
            </span>
          ))}
        </nav>
        <div className="mt-auto hidden items-center justify-between gap-2 px-2 text-[0.9rem] lg:flex">
          <span className="flex min-w-0 items-center gap-2 font-[560]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar">
              A
            </span>
            <span className="truncate">{administradora.nome}</span>
          </span>
          <LogOutIcon className="size-4 opacity-70" />
        </div>
      </header>
      <main className={cn("min-w-0", rodapeCelular && "pb-20 lg:pb-0")}>{children}</main>
      {rodapeCelular && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card p-3 lg:hidden">
          {rodapeCelular}
        </div>
      )}
      {sobreposto}
    </div>
  );
}

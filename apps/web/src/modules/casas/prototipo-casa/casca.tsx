// PROTÓTIPO (ticket #9): a casca da Casa (DESIGN.md) com dados fictícios. Cópia simplificada de
// CasaLayout, sem API.
import { cn } from "cn";
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronsUpDownIcon,
  LayoutListIcon,
  LogOutIcon,
  type LucideIcon,
  PlusIcon,
  SettingsIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { hoje } from "@/modules/casas/prototipo-casa/dados";
import type { CasaFicticia } from "@/modules/casas/prototipo-casa/estado";

export interface ItemDaLateral {
  nome: string;
  icone: LucideIcon;
  ativo?: boolean;
  onClick?: () => void;
}

function Seletor({ nome }: { nome: string }) {
  return (
    <span className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-[1.05rem] font-[650] lg:text-[0.95rem]">
      <span className="truncate">{nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </span>
  );
}

const celula =
  "flex flex-col items-center justify-center gap-0.5 text-[0.75rem] font-[560] [&_svg]:size-5";

export function CascaDaCasa({
  estado,
  itens,
  preferencias,
  onPreferencias,
  titulo,
  onVoltar,
  children,
}: {
  estado: CasaFicticia;
  /** A navegação da lateral, depois de Painel e Bens. */
  itens: ItemDaLateral[];
  /** As Preferências do Usuário estão abertas. */
  preferencias?: boolean;
  onPreferencias: () => void;
  /** O título do cabeçalho do celular, com o botão de voltar. */
  titulo: string;
  onVoltar: () => void;
  children: ReactNode;
}) {
  const todos: ItemDaLateral[] = [
    { nome: "Painel", icone: LayoutListIcon },
    { nome: "Bens", icone: ArmchairIcon },
    ...itens,
  ];
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground lg:flex lg:h-svh lg:flex-col lg:gap-6 lg:px-3 lg:py-5">
        <div className="flex h-14 items-center gap-1 px-2 lg:hidden">
          <button
            type="button"
            aria-label="Voltar"
            onClick={onVoltar}
            className="flex size-11 shrink-0 items-center justify-center rounded-sm hover:bg-sidebar-accent [&_svg]:size-5"
          >
            <ArrowLeftIcon />
          </button>
          <span className="min-w-0 flex-1 truncate font-[650]">{titulo}</span>
          <Datador hoje={hoje} className="mr-2" />
        </div>
        <div className="hidden flex-col items-start gap-3 px-2 lg:flex">
          <Marca />
          <Seletor nome={estado.casa.nome} />
        </div>
        <nav className="hidden flex-col gap-0.5 lg:flex">
          {todos.map(({ nome, icone: Icone, ativo, onClick }) => (
            <button
              type="button"
              key={nome}
              onClick={onClick}
              className={cn(
                "flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-left text-[0.95rem] font-[560]",
                ativo ? "-mr-3 bg-background text-foreground" : "hover:bg-sidebar-accent",
              )}
            >
              <Icone className="size-[1.1rem]" />
              {nome}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden items-center justify-between gap-2 px-2 text-[0.9rem] lg:flex">
          <span className="flex min-w-0 items-center gap-2 font-[560]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar">
              {estado.eu.nome.charAt(0)}
            </span>
            <span className="truncate">{estado.eu.nome}</span>
          </span>
          <span className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Preferências"
              onClick={onPreferencias}
              className={cn(
                "flex size-8 items-center justify-center rounded-sm [&_svg]:size-4",
                preferencias
                  ? "bg-background text-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent",
              )}
            >
              <SettingsIcon />
            </button>
            <LogOutIcon className="mx-2 size-4 opacity-70" />
          </span>
        </div>
      </header>
      <main className="min-w-0 max-lg:pb-32">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-3 gap-1 border-t bg-card px-2 py-1.5 lg:hidden">
        <span className={cn(celula, "text-muted-foreground")}>
          <LayoutListIcon />
          Painel
        </span>
        <span className={cn(celula, "text-muted-foreground")}>
          <ArmchairIcon />
          Bens
        </span>
        <span className={cn(celula, "rounded-[0.2rem] bg-primary text-primary-foreground")}>
          <PlusIcon />
          Registrar
        </span>
      </nav>
    </div>
  );
}

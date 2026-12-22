// PROTÓTIPO (ticket #11): a casca da Casa (DESIGN.md) com dados fictícios, para as variantes
// mostrarem onde as Compras moram. Cópia simplificada de CasaLayout, sem API, com a barra inferior
// do celular que chega com os Bens: Painel, Bens e Registrar.
import { cn } from "cn";
import {
  ArmchairIcon,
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
import { casa, membro } from "@/modules/compras/prototipo-compras/dados";

export interface ItemDaLateral {
  nome: string;
  icone: LucideIcon;
  ativo?: boolean;
  onClick?: () => void;
}

function SeletorFicticio() {
  return (
    <button
      type="button"
      className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-left text-[1.05rem] font-[650] hover:bg-sidebar-accent lg:text-[0.95rem]"
    >
      <span className="truncate">{casa.nome}</span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

/** A barra inferior do celular (DESIGN.md): as seções e a célula Registrar, violeta. */
function BarraInferior({
  onBens,
  onRegistrar,
  extra,
}: {
  onBens?: () => void;
  onRegistrar?: () => void;
  /** Mais uma seção, entre Bens e Registrar. */
  extra?: ItemDaLateral;
}) {
  const secao =
    "flex flex-col items-center justify-center gap-0.5 text-[0.75rem] font-[560] [&_svg]:size-5";
  return (
    <nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 grid h-16 gap-1 border-t bg-card px-2 py-1.5 lg:hidden",
        extra ? "grid-cols-4" : "grid-cols-3",
      )}
    >
      <button type="button" className={cn(secao, "text-muted-foreground")}>
        <LayoutListIcon />
        Painel
      </button>
      <button
        type="button"
        onClick={onBens}
        className={cn(secao, extra ? "text-muted-foreground" : "text-primary")}
      >
        <ArmchairIcon />
        Bens
      </button>
      {extra && (
        <button type="button" onClick={extra.onClick} className={cn(secao, "text-primary")}>
          <extra.icone />
          {extra.nome}
        </button>
      )}
      <button
        type="button"
        onClick={onRegistrar}
        className={cn(secao, "rounded-[0.2rem] bg-primary text-primary-foreground")}
      >
        <PlusIcon />
        Registrar
      </button>
    </nav>
  );
}

export function CascaDaCasa({
  itens,
  acaoDaLateral,
  cabecalhoCelular,
  barraInferior,
  onBens,
  onRegistrar,
  secaoExtra,
  rodapeCelular,
  children,
}: {
  /** A navegação da lateral, além do Painel. */
  itens: ItemDaLateral[];
  /** O botão de cadastro da lateral, embaixo da navegação. */
  acaoDaLateral?: ReactNode;
  /** Troca o cabeçalho pardo do celular. */
  cabecalhoCelular?: ReactNode;
  /** Mostra a barra inferior do celular. Telas de cadastro a escondem. */
  barraInferior?: boolean;
  onBens?: () => void;
  onRegistrar?: () => void;
  secaoExtra?: ItemDaLateral;
  /** Fixo no pé, só no celular, no lugar da barra. */
  rodapeCelular?: ReactNode;
  children: ReactNode;
}) {
  const todos: ItemDaLateral[] = [{ nome: "Painel", icone: LayoutListIcon }, ...itens];
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground lg:flex lg:h-svh lg:flex-col lg:gap-6 lg:px-3 lg:py-5">
        <div className="lg:hidden">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <SeletorFicticio />
              <Datador hoje={casa.hoje} />
            </div>
          )}
        </div>
        <div className="hidden flex-col items-start gap-3 px-2 lg:flex">
          <Marca />
          <SeletorFicticio />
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
        {acaoDaLateral && (
          <div className="hidden gap-2 px-2 lg:flex lg:flex-col">{acaoDaLateral}</div>
        )}
        <div className="mt-auto hidden items-center justify-between gap-2 px-2 text-[0.9rem] lg:flex">
          <span className="flex min-w-0 items-center gap-2 font-[560]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar">
              A
            </span>
            <span className="truncate">{membro.nome}</span>
          </span>
          <span className="flex items-center gap-2 opacity-70">
            <SettingsIcon className="size-4" />
            <LogOutIcon className="size-4" />
          </span>
        </div>
      </header>
      <main className={cn("min-w-0", (barraInferior || rodapeCelular) && "max-lg:pb-20")}>
        {children}
      </main>
      {rodapeCelular ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card p-3 lg:hidden">
          {rodapeCelular}
        </div>
      ) : (
        barraInferior && (
          <BarraInferior onBens={onBens} onRegistrar={onRegistrar} extra={secaoExtra} />
        )
      )}
    </div>
  );
}

/** O cabeçalho do celular em telas de detalhe e de cadastro: voltar ou cancelar, título e ação. */
export function CabecalhoProprio({
  voltar,
  titulo,
  acao,
}: {
  voltar: ReactNode;
  titulo: string;
  acao?: ReactNode;
}) {
  return (
    <div className="flex h-14 items-center gap-1 px-2">
      {voltar}
      <span className="min-w-0 flex-1 truncate font-[650]">{titulo}</span>
      {acao}
    </div>
  );
}

export const botaoDoCabecalho =
  "flex size-11 shrink-0 items-center justify-center rounded-sm hover:bg-sidebar-accent [&_svg]:size-5";

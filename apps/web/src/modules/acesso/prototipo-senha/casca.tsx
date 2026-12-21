// PROTÓTIPO (ticket #6): a casca da Casa (DESIGN.md) com dados fictícios, para as variantes
// da troca de senha mostrarem por onde se chega a ela. Cópia simplificada de CasaLayout, sem API.
import { cn } from "cn";
import {
  CheckIcon,
  ChevronsUpDownIcon,
  LayoutListIcon,
  LogOutIcon,
  type LucideIcon,
  MailIcon,
  PlusIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { ana, casa } from "@/modules/acesso/prototipo-senha/dados";

/** O item que a variante põe no menu do seletor de Casa, destacado no protótipo. */
export interface ItemNovo {
  nome: string;
  icone: LucideIcon;
  onClick?: () => void;
}

function MenuDoSeletor({ itemNovo }: { itemNovo: ItemNovo }) {
  const Icone = itemNovo.icone;
  const item = "flex min-h-10 w-full items-center gap-2 rounded-sm px-2.5 text-left";
  return (
    <div className="absolute top-full left-0 z-30 mt-1 w-64 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
      <div className={cn(item, "min-h-11 justify-between")}>
        <span className="flex flex-col">
          <span className="font-[620]">Apartamento Centro</span>
          <span className="text-[0.8rem] text-muted-foreground">Membro</span>
        </span>
      </div>
      <div className={cn(item, "min-h-11 justify-between")}>
        <span className="flex flex-col">
          <span className="font-[620]">{casa.nome}</span>
          <span className="text-[0.8rem] text-muted-foreground">Administrador</span>
        </span>
        <CheckIcon className="size-4" />
      </div>
      <div className="-mx-1 my-1 h-px bg-border" />
      <div className={item}>
        <MailIcon className="size-4" />
        Convites
      </div>
      <button
        type="button"
        onClick={itemNovo.onClick}
        className={cn(item, "bg-accent text-accent-foreground ring-2 ring-ring/50")}
      >
        <Icone className="size-4" />
        {itemNovo.nome}
      </button>
      <div className={cn(item, "font-[560] text-primary")}>
        <PlusIcon className="size-4" />
        Nova Casa
      </div>
      <div className={item}>
        <LogOutIcon className="size-4" />
        Sair
      </div>
    </div>
  );
}

function Seletor({ menu }: { menu?: ItemNovo }) {
  return (
    <div className="relative">
      <span className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-[1.05rem] font-[650] lg:text-[0.95rem]">
        <span className="truncate">{casa.nome}</span>
        <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
      </span>
      {menu && <MenuDoSeletor itemNovo={menu} />}
    </div>
  );
}

/** O Membro no pé da lateral, com as ações que a variante põe ao lado do nome. */
export function MembroNoPe({ children, nome }: { children?: ReactNode; nome?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-2 text-[0.9rem]">
      {nome ?? (
        <span className="flex min-w-0 items-center gap-2 font-[560]">
          <Avatar />
          <span className="truncate">{ana.nome}</span>
        </span>
      )}
      <span className="flex items-center gap-0.5">{children}</span>
    </div>
  );
}

export function Avatar() {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar">
      A
    </span>
  );
}

export const iconeDoPardo =
  "flex size-8 items-center justify-center rounded-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground [&_svg]:size-4";

export function CascaDaCasa({
  painelAtivo = true,
  menu,
  pe,
  cabecalhoCelular,
  rodapeCelular,
  sobreposto,
  children,
}: {
  painelAtivo?: boolean;
  /** Abre o menu do seletor, com o item da variante. */
  menu?: ItemNovo;
  /** O pé da lateral. */
  pe: ReactNode;
  /** Troca o cabeçalho pardo do celular. */
  cabecalhoCelular?: ReactNode;
  /** Fixo no pé, só no celular. */
  rodapeCelular?: ReactNode;
  /** O que abre por cima (janela, folha). */
  sobreposto?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 bg-sidebar text-sidebar-foreground lg:flex lg:h-svh lg:flex-col lg:gap-6 lg:px-3 lg:py-5">
        <div className="lg:hidden">
          {cabecalhoCelular ?? (
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <Seletor menu={menu} />
              <Datador hoje={casa.hoje} />
            </div>
          )}
        </div>
        <div className="hidden flex-col items-start gap-3 px-2 lg:flex">
          <Marca />
          <Seletor menu={menu} />
        </div>
        <nav className="hidden flex-col gap-0.5 lg:flex">
          {[
            { nome: "Painel", icone: LayoutListIcon, ativo: painelAtivo },
            { nome: "Convites", icone: MailIcon, ativo: false },
          ].map(({ nome, icone: Icone, ativo }) => (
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
        <div className="mt-auto hidden lg:block">{pe}</div>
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

/** O Painel atrás, só para dar lugar às variantes que abrem por cima dele. */
export function PainelFicticio({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8">
      <h1 className="text-display max-lg:text-[1.75rem]">Painel</h1>
      {children}
      <div className="flex flex-col divide-y overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-border">
        {["Internet · março", "Condomínio · março", "Luz · março"].map((conta) => (
          <div key={conta} className="flex items-center gap-4 px-4 py-3.5">
            <span className="w-10 text-center text-date">1{conta.length % 9}</span>
            <span className="font-[620]">{conta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const botaoDoCabecalho =
  "flex size-11 shrink-0 items-center justify-center rounded-sm outline-none hover:bg-sidebar-accent [&_svg]:size-5";

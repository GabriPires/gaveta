import { Link, type LinkProps, useSearch } from "@tanstack/react-router";
import { cn } from "cn";
import { ArmchairIcon, LayoutListIcon, type LucideIcon, PlusIcon } from "lucide-react";

const celula =
  "flex flex-col items-center justify-center gap-0.5 rounded-[0.2rem] text-[0.75rem] font-[560] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5";

function Secao({
  icone: Icone,
  children,
  ...link
}: LinkProps & { icone: LucideIcon; children: React.ReactNode }) {
  return (
    <Link
      {...link}
      className={cn(celula, "text-muted-foreground")}
      activeProps={{ className: "text-primary" }}
    >
      <Icone />
      {children}
    </Link>
  );
}

/**
 * A barra inferior do celular (DESIGN.md): as seções e a célula Registrar,
 * violeta. Por enquanto Painel, Bens e Registrar; Contas e Buscar chegam com as
 * suas telas. Registrar abre o cadastro de um Bem, já no Cômodo aberto. Some
 * nas telas que fixam a ação delas no pé (`rodapeDoCelular`), como os cadastros.
 */
export function BarraDoCelular({ casaId }: { casaId: string }) {
  // Dentro de um Cômodo, o Bem novo já vem com ele.
  const { comodo } = useSearch({ strict: false });
  return (
    <nav
      aria-label="Barra do celular"
      className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-3 gap-1 border-t bg-card px-2 py-1.5 group-has-[.rodape-do-celular]/casa:hidden lg:hidden"
    >
      <Secao
        to="/casas/$casaId"
        params={{ casaId }}
        activeOptions={{ exact: true }}
        icone={LayoutListIcon}
      >
        Painel
      </Secao>
      <Secao to="/casas/$casaId/bens" params={{ casaId }} icone={ArmchairIcon}>
        Bens
      </Secao>
      <Link
        to="/casas/$casaId/bens"
        params={{ casaId }}
        search={{ comodo, novo: true }}
        className={cn(celula, "bg-primary text-primary-foreground")}
      >
        <PlusIcon />
        Registrar
      </Link>
    </nav>
  );
}

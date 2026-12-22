import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "cn";
import { ArmchairIcon, LayoutListIcon, type LucideIcon, PlusIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const celula =
  "flex flex-col items-center justify-center gap-0.5 rounded-[0.2rem] text-[0.75rem] font-[560] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5";

function Secao({
  icone: Icone,
  ativo,
  children,
  ...link
}: LinkProps & {
  icone: LucideIcon;
  /** Uma tela que se abre por esta seção está aberta, em outro endereço. */
  ativo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      {...link}
      className={cn(celula, ativo ? "text-primary" : "text-muted-foreground")}
      activeProps={{ className: "text-primary" }}
      {...(ativo && { "aria-current": "true" })}
    >
      <Icone />
      {children}
    </Link>
  );
}

/** O que dá para registrar. O item diz para que serve quem ainda não sabe a diferença. */
function ItemDoRegistrar({
  titulo,
  descricao,
  ...link
}: LinkProps & { titulo: string; descricao: string }) {
  return (
    <DropdownMenuItem className="px-3 py-2.5" render={<Link {...link} />}>
      <span className="flex flex-col">
        <span className="text-[0.95rem] font-[620]">{titulo}</span>
        <span className="text-meta text-muted-foreground">{descricao}</span>
      </span>
    </DropdownMenuItem>
  );
}

/**
 * A barra inferior do celular (DESIGN.md): as seções e a célula Registrar,
 * violeta. Por enquanto Painel, Bens e Registrar; Contas e Buscar chegam com as
 * suas telas. Registrar pergunta o quê, e abre o cadastro já no Cômodo aberto.
 * Some nas telas que fixam a ação delas no pé (`rodapeDoCelular`), como os
 * cadastros.
 */
export function BarraDoCelular({
  casaId,
  nasCompras,
  comodo,
}: {
  casaId: string;
  /** Uma Compra está aberta: a seção dela é a dos Bens. */
  nasCompras: boolean;
  /** O Cômodo aberto, com que os Bens novos já vêm. */
  comodo?: string;
}) {
  const daCasa = { params: { casaId } };
  return (
    <nav
      aria-label="Barra do celular"
      className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-3 gap-1 border-t bg-card px-2 py-1.5 group-has-[.rodape-do-celular]/casa:hidden lg:hidden"
    >
      <Secao to="/casas/$casaId" {...daCasa} activeOptions={{ exact: true }} icone={LayoutListIcon}>
        Painel
      </Secao>
      <Secao to="/casas/$casaId/bens" {...daCasa} icone={ArmchairIcon} ativo={nasCompras}>
        Bens
      </Secao>
      <DropdownMenu>
        <DropdownMenuTrigger className={cn(celula, "bg-primary text-primary-foreground")}>
          <PlusIcon />
          Registrar
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={12} className="w-72">
          <DropdownMenuGroup>
            <ItemDoRegistrar
              to="/casas/$casaId/compras/nova"
              {...daCasa}
              search={{ comodo }}
              titulo="Compra"
              descricao="Um ou mais Bens, com a loja e o pagamento"
            />
            <ItemDoRegistrar
              to="/casas/$casaId/bens"
              {...daCasa}
              search={{ comodo, novo: true }}
              titulo="Bem sem Compra"
              descricao="Um presente, ou algo que já era da Casa"
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

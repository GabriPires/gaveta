import type { Casa, CasaDaLista, Sessao } from "@gaveta/shared";
import { Link, type LinkProps, useMatchRoute, useSearch } from "@tanstack/react-router";
import { cn } from "cn";
import {
  ArmchairIcon,
  HouseIcon,
  LayoutListIcon,
  LogOutIcon,
  type LucideIcon,
  SettingsIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { LugarDoCabecalhoDoCelular } from "@/components/celular";
import { Datador } from "@/components/datador";
import { LinkBotao } from "@/components/link-botao";
import { Marca } from "@/components/marca";
import { Button } from "@/components/ui/button";
import { useSair } from "@/modules/acesso/hooks/use-sair";
import { BarraDoCelular } from "@/modules/casas/components/barra-do-celular";
import { SeletorDeCasa } from "@/modules/casas/components/seletor-de-casa";
import { useUsarCasa } from "@/modules/casas/hooks/use-usar-casa";

const itemAtivo = "-mr-3 bg-background text-foreground hover:bg-background";

function ItemDaLateral({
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
      className={cn(
        "flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-[0.95rem] font-[560] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50",
        ativo && itemAtivo,
      )}
      activeProps={{ className: itemAtivo }}
      {...(ativo && { "aria-current": "true" })}
    >
      <Icone className="size-[1.1rem]" />
      {children}
    </Link>
  );
}

// Escondem o cabeçalho padrão do celular quando a tela põe o dela.
const semCabecalhoProprio =
  "max-lg:group-has-[[data-slot=cabecalho-do-celular]:not(:empty)]/casca:hidden";

/**
 * A casca das telas de uma Casa (DESIGN.md): no desktop, a lateral parda com a
 * marca, o seletor de Casa, as seções, a Nova Compra e o Usuário no pé; no celular, o
 * cabeçalho pardo com o seletor e o datador com o "hoje" da Casa. As
 * Preferências do Usuário abrem pelo pé da lateral e, no celular, pelo seletor. No
 * celular, a barra inferior leva às seções e ao Registrar. As outras seções chegam
 * com as suas telas. A Casa aberta
 * vira a última usada, onde o Gaveta abre da próxima vez.
 */
export function CasaLayout({
  casa,
  casas,
  usuario,
  children,
}: {
  casa: Casa;
  casas: CasaDaLista[];
  usuario: Sessao["usuario"];
  children: React.ReactNode;
}) {
  const sair = useSair();
  const onSair = () => sair.mutate();
  const { mutate: usar } = useUsarCasa();
  useEffect(() => usar(casa.id), [usar, casa.id]);
  const abertaEm = useMatchRoute();
  const nosConvites = abertaEm({ to: "/casas/$casaId/convites" }) !== false;
  // As Compras não têm seção própria: chega-se a elas pelos Bens.
  const nasCompras =
    abertaEm({ to: "/casas/$casaId/compras/nova" }) !== false ||
    abertaEm({ to: "/casas/$casaId/compras/$compraId" }) !== false;
  // Dentro de um Cômodo, os Bens novos já vêm com ele.
  const { comodo } = useSearch({ strict: false });
  const [cabecalho, setCabecalho] = useState<HTMLElement | null>(null);

  return (
    <div className="group/casa min-h-svh lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="group/casca sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-sidebar px-4 text-sidebar-foreground lg:h-svh lg:flex-col lg:items-stretch lg:justify-start lg:gap-6 lg:px-3 lg:py-5">
        <div
          ref={setCabecalho}
          data-slot="cabecalho-do-celular"
          className="-mx-2 flex min-w-0 flex-1 items-center gap-1 empty:hidden lg:hidden"
        />
        <div className={`flex min-w-0 flex-col items-start gap-3 lg:px-2 ${semCabecalhoProprio}`}>
          <Marca className="hidden lg:inline" />
          <SeletorDeCasa casa={casa} casas={casas} onSair={onSair} />
        </div>
        <Datador hoje={casa.hoje} className={`lg:hidden ${semCabecalhoProprio}`} />
        <nav aria-label="Seções" className="hidden flex-col gap-0.5 lg:flex">
          <ItemDaLateral
            to="/casas/$casaId"
            params={{ casaId: casa.id }}
            activeOptions={{ exact: true }}
            icone={LayoutListIcon}
          >
            Painel
          </ItemDaLateral>
          <ItemDaLateral
            to="/casas/$casaId/bens"
            params={{ casaId: casa.id }}
            icone={ArmchairIcon}
            ativo={nasCompras}
          >
            Bens
          </ItemDaLateral>
          <ItemDaLateral
            to="/casas/$casaId/administracao"
            params={{ casaId: casa.id }}
            icone={HouseIcon}
            ativo={nosConvites}
          >
            Casa
          </ItemDaLateral>
        </nav>
        <LinkBotao
          to="/casas/$casaId/compras/nova"
          params={{ casaId: casa.id }}
          search={{ comodo }}
          size="lg"
          className="mx-2 hidden h-10 lg:inline-flex"
        >
          Nova Compra
        </LinkBotao>
        <div className="mt-auto hidden items-center justify-between gap-2 px-2 text-[0.9rem] lg:flex">
          <span className="flex min-w-0 items-center gap-2 font-[560]">
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground text-[0.75rem] font-bold text-sidebar"
            >
              {usuario.nome.trim().charAt(0).toUpperCase()}
            </span>
            <span className="truncate">{usuario.nome}</span>
          </span>
          <span className="flex items-center gap-0.5">
            <Link
              to="/casas/$casaId/preferencias"
              params={{ casaId: casa.id }}
              aria-label="Preferências"
              className="flex size-8 items-center justify-center rounded-sm text-sidebar-foreground/70 outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 [&_svg]:size-4"
              activeProps={{ className: "bg-background text-foreground hover:bg-background" }}
            >
              <SettingsIcon />
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sair"
              disabled={sair.isPending}
              onClick={onSair}
              className="hover:bg-sidebar-accent"
            >
              <LogOutIcon />
            </Button>
          </span>
        </div>
      </header>
      <LugarDoCabecalhoDoCelular value={cabecalho}>
        <main className="min-w-0 max-lg:pb-16 max-lg:group-has-[.rodape-do-celular]/casa:pb-0">
          {children}
        </main>
      </LugarDoCabecalhoDoCelular>
      <BarraDoCelular casaId={casa.id} nasCompras={nasCompras} comodo={comodo} />
    </div>
  );
}

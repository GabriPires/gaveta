import type { Casa, CasaDaLista, Sessao } from "@gaveta/shared";
import { Link } from "@tanstack/react-router";
import { LayoutListIcon, LogOutIcon } from "lucide-react";
import { useEffect } from "react";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { Button } from "@/components/ui/button";
import { useSair } from "@/modules/acesso/hooks/use-sair";
import { SeletorDeCasa } from "@/modules/casas/components/seletor-de-casa";
import { useUsarCasa } from "@/modules/casas/hooks/use-usar-casa";

/**
 * A casca das telas de uma Casa (DESIGN.md): no desktop, a lateral parda com a
 * marca, o seletor de Casa, as seções e o Usuário no pé; no celular, o
 * cabeçalho pardo com o seletor e o datador com o "hoje" da Casa. As outras
 * seções e a barra inferior do celular chegam com as suas telas. A Casa aberta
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

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-sidebar px-4 text-sidebar-foreground lg:h-svh lg:flex-col lg:items-stretch lg:justify-start lg:gap-6 lg:px-3 lg:py-5">
        <div className="flex min-w-0 flex-col items-start gap-3 lg:px-2">
          <Marca className="hidden lg:inline" />
          <SeletorDeCasa casa={casa} casas={casas} onSair={onSair} />
        </div>
        <Datador hoje={casa.hoje} className="lg:hidden" />
        <nav aria-label="Seções" className="hidden flex-col gap-0.5 lg:flex">
          <Link
            to="/casas/$casaId"
            params={{ casaId: casa.id }}
            activeOptions={{ exact: true }}
            className="flex h-10 items-center gap-3 rounded-l-md rounded-r-sm px-3 text-[0.95rem] font-[560] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
            activeProps={{ className: "-mr-3 bg-background text-foreground hover:bg-background" }}
          >
            <LayoutListIcon className="size-[1.1rem]" />
            Painel
          </Link>
        </nav>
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
        </div>
      </header>
      <main className="min-w-0">{children}</main>
    </div>
  );
}

import type { Casa, CasaDaLista, Papel } from "@gaveta/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronsUpDownIcon, LogOutIcon, MailIcon, PlusIcon, SettingsIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nomeDoPapel: Record<Papel, string> = { administrador: "Administrador", membro: "Membro" };

/**
 * O seletor de Casa da casca (a variante A do ticket #7): o nome da Casa aberta,
 * que abre um menu com as Casas do Usuário, os Convites (para o Administrador),
 * as Preferências, "Nova Casa" e "Sair". Trocar de Casa é trocar de endereço, e
 * cada tela passa a mostrar só os dados da Casa escolhida.
 */
export function SeletorDeCasa({
  casa,
  casas,
  onSair,
}: {
  casa: Casa;
  casas: CasaDaLista[];
  onSair: () => void;
}) {
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-1 text-left text-[1.05rem] font-[650] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 data-popup-open:bg-sidebar-accent lg:text-[0.95rem]">
        <span className="truncate">{casa.nome}</span>
        <ChevronsUpDownIcon className="size-4 shrink-0 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuRadioGroup
          aria-label="Suas Casas"
          value={casa.id}
          onValueChange={(casaId: string) => navigate({ to: "/casas/$casaId", params: { casaId } })}
        >
          {casas.map((opcao) => (
            <DropdownMenuRadioItem key={opcao.id} value={opcao.id} className="min-h-11 pl-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-[620]">{opcao.nome}</span>
                <span className="text-[0.8rem] text-muted-foreground">
                  {nomeDoPapel[opcao.papel]}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {/* No celular, sem a lateral, os Convites da Casa abrem por aqui. */}
          {casa.papel === "administrador" && (
            <DropdownMenuItem
              render={<Link to="/casas/$casaId/convites" params={{ casaId: casa.id }} />}
              className="min-h-10 pl-2.5"
            >
              <MailIcon />
              Convites
            </DropdownMenuItem>
          )}
          {/* No celular, sem o pé da lateral, as Preferências também abrem por aqui. */}
          <DropdownMenuItem
            render={<Link to="/casas/$casaId/preferencias" params={{ casaId: casa.id }} />}
            className="min-h-10 pl-2.5"
          >
            <SettingsIcon />
            Preferências
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link to="/casas/nova" />}
            className="min-h-10 pl-2.5 font-[560] text-primary"
          >
            <PlusIcon />
            Nova Casa
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onSair} className="min-h-10 pl-2.5">
            <LogOutIcon />
            Sair
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// PROTÓTIPO (ticket #6), variante B, "Janela pelo Membro": sem tela nova. No desktop, o nome
// do Membro no pé da lateral abre um menu (Trocar a senha, Sair); no celular, o item fica no
// menu do seletor de Casa. A troca abre por cima da tela em que a pessoa está: uma janela no
// desktop, uma folha que sobe do pé no celular. Ao trocar, a janela fecha e a tela avisa.
import { ChevronsUpDownIcon, KeyRoundIcon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  CascaDaCasa,
  MembroNoPe,
  PainelFicticio,
} from "@/modules/acesso/prototipo-senha/casca";
import { ana, type TelaDaTroca } from "@/modules/acesso/prototipo-senha/dados";
import { CampoSenha, Nota } from "@/modules/acesso/prototipo-senha/pecas";

function MenuDoMembro({ ir }: { ir: (tela: TelaDaTroca) => void }) {
  const item = "flex min-h-10 w-full items-center gap-2 rounded-sm px-2.5 text-left";
  return (
    <div className="absolute bottom-full left-0 z-30 mb-1 w-56 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
      <p className="px-2.5 py-1.5 text-[0.8rem] text-muted-foreground">{ana.email}</p>
      <button
        type="button"
        onClick={() => ir("formulario")}
        className={`${item} bg-accent text-accent-foreground ring-2 ring-ring/50`}
      >
        <KeyRoundIcon className="size-4" />
        Trocar a senha
      </button>
      <div className={item}>
        <LogOutIcon className="size-4" />
        Sair
      </div>
    </div>
  );
}

function Formulario({ tela, ir }: { tela: TelaDaTroca; ir: (tela: TelaDaTroca) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-headline">Trocar a senha</h2>
        <p className="text-meta text-muted-foreground">
          Ao trocar, o Gaveta sai dos outros aparelhos. Este continua conectado.
        </p>
      </div>
      <CampoSenha
        id="b-atual"
        rotulo="Senha atual"
        autoComplete="current-password"
        mostrar
        erro={tela === "senha-errada" ? "A senha atual não confere." : undefined}
      />
      <CampoSenha id="b-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." mostrar />
      <div className="flex flex-col-reverse gap-2 lg:flex-row lg:justify-end">
        <Button
          variant="outline"
          size="lg"
          className="h-10 max-lg:h-11"
          onClick={() => ir("entrada")}
        >
          Cancelar
        </Button>
        <Button size="lg" className="h-10 max-lg:h-11" onClick={() => ir("trocada")}>
          Trocar a senha
        </Button>
      </div>
    </div>
  );
}

export function TrocaB({ tela, ir }: { tela: TelaDaTroca; ir: (tela: TelaDaTroca) => void }) {
  const aberta = tela === "formulario" || tela === "senha-errada";
  const pe = (
    <div className="relative">
      {tela === "entrada" && <MenuDoMembro ir={ir} />}
      <MembroNoPe
        nome={
          <button
            type="button"
            onClick={() => ir("entrada")}
            className="-mx-1 flex min-w-0 flex-1 items-center gap-2 rounded-sm px-1 py-1 font-[560] hover:bg-sidebar-accent"
          >
            <Avatar />
            <span className="truncate">{ana.nome}</span>
            <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 opacity-70" />
          </button>
        }
      />
    </div>
  );

  return (
    <CascaDaCasa
      pe={pe}
      menu={
        tela === "entrada"
          ? { nome: "Trocar a senha", icone: KeyRoundIcon, onClick: () => ir("formulario") }
          : undefined
      }
      sobreposto={
        aberta && (
          <div className="fixed inset-0 z-40 flex items-end bg-foreground/30 lg:items-center lg:justify-center">
            <div className="w-full rounded-t-md bg-card p-4 pb-6 ring-1 ring-border lg:w-[26rem] lg:rounded-md lg:p-6">
              <Formulario tela={tela} ir={ir} />
            </div>
          </div>
        )
      }
    >
      <PainelFicticio>
        {tela === "trocada" && (
          <Nota role="status">
            Senha trocada. O Gaveta saiu dos outros aparelhos; este continua conectado.
          </Nota>
        )}
      </PainelFicticio>
    </CascaDaCasa>
  );
}

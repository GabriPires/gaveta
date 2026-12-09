// PROTÓTIPO (ticket #8), variante C, "Pelo seletor": nenhuma seção nova. O menu do seletor de
// Casa ganha "Convidar pessoas" (só para o Administrador), que abre uma janela sobre a tela
// (no celular, uma folha que sobe do pé) com o e-mail e, embaixo, os Convites esperando
// resposta, com Reenviar e Cancelar em ícones.
import { CheckIcon, LogOutIcon, PlusIcon, RotateCwIcon, UserPlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Carimbo } from "@/components/carimbo";
import { dataDoCarimbo } from "@/components/datador";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CascaDaCasa } from "@/modules/casas/prototipo-convites/casca";
import { casa, dataCurta, type TelaDosConvites } from "@/modules/casas/prototipo-convites/dados";
import { useConvitesFicticios } from "@/modules/casas/prototipo-convites/estado";

function MenuDoSeletor({ onConvidar, onFechar }: { onConvidar: () => void; onFechar: () => void }) {
  return (
    <>
      <button
        type="button"
        aria-label="Fechar o menu"
        className="fixed inset-0 z-30 cursor-default"
        onClick={onFechar}
      />
      <div className="fixed top-12 left-4 z-40 w-64 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border lg:top-24 lg:left-5">
        <div className="flex min-h-11 items-center justify-between rounded-sm px-2.5">
          <span className="flex flex-col">
            <span className="font-[620]">{casa.nome}</span>
            <span className="text-[0.8rem] text-muted-foreground">Administrador</span>
          </span>
          <CheckIcon className="size-4" />
        </div>
        <div className="my-1 h-px bg-border" />
        <button
          type="button"
          onClick={onConvidar}
          className="flex min-h-10 w-full items-center gap-2 rounded-sm px-2.5 font-[560] hover:bg-accent"
        >
          <UserPlusIcon className="size-4" />
          Convidar pessoas
        </button>
        <span className="flex min-h-10 items-center gap-2 px-2.5 font-[560] text-primary">
          <PlusIcon className="size-4" />
          Nova Casa
        </span>
        <span className="flex min-h-10 items-center gap-2 px-2.5">
          <LogOutIcon className="size-4" />
          Sair
        </span>
      </div>
    </>
  );
}

function JanelaDeConvites({ tela, onFechar }: { tela: TelaDosConvites; onFechar: () => void }) {
  const { convites, aviso, convidar, reenviar, cancelar } = useConvitesFicticios(tela);
  const [email, setEmail] = useState(tela === "convidar" ? "elisa@exemplo.com" : "");
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-foreground/25 lg:items-center">
      <div
        role="dialog"
        aria-label="Convidar pessoas"
        className="flex max-h-[85svh] w-full flex-col gap-5 overflow-y-auto rounded-t-md bg-card p-5 ring-1 ring-border lg:max-w-md lg:rounded-md lg:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-headline">Convidar pessoas</h2>
            <p className="text-meta text-muted-foreground">para {casa.nome}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onFechar}>
            <XIcon />
          </Button>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!email.trim()) return;
            convidar(email);
            setEmail("");
          }}
        >
          <Input
            aria-label="E-mail"
            type="email"
            placeholder="E-mail de quem mora com você"
            className="h-10"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" size="lg" className="h-10">
            Convidar
          </Button>
        </form>
        {aviso && <p className="text-meta text-muted-foreground">{aviso}</p>}
        <div className="flex flex-col gap-2">
          <h3 className="text-label text-muted-foreground">Esperando resposta</h3>
          {convites.length === 0 ? (
            <p className="text-meta text-muted-foreground">Nenhum Convite aberto.</p>
          ) : (
            <ul className="flex flex-col">
              {convites.map((convite) => (
                <li
                  key={convite.id}
                  className="flex items-center gap-2 border-t py-2 last:border-b"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-[620]">{convite.email}</span>
                    {convite.situacao === "pendente" ? (
                      <span className="text-meta text-muted-foreground">
                        vale até {dataCurta(convite.expiraEm)}
                      </span>
                    ) : (
                      <span className="text-meta text-destructive">
                        expirou em {dataCurta(convite.expiraEm)}
                      </span>
                    )}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Reenviar para ${convite.email}`}
                    title="Reenviar"
                    onClick={() => reenviar(convite.id)}
                  >
                    <RotateCwIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Cancelar o Convite de ${convite.email}`}
                    title="Cancelar"
                    onClick={() => cancelar(convite.id)}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConvitesC({ tela }: { tela: TelaDosConvites }) {
  const [menu, setMenu] = useState(false);
  const [janela, setJanela] = useState(true);
  return (
    <CascaDaCasa
      painelAtivo
      onSeletor={() => setMenu(true)}
      sobreposto={
        <>
          {menu && (
            <MenuDoSeletor
              onFechar={() => setMenu(false)}
              onConvidar={() => {
                setMenu(false);
                setJanela(true);
              }}
            />
          )}
          {janela && <JanelaDeConvites tela={tela} onFechar={() => setJanela(false)} />}
        </>
      }
    >
      <div className="flex flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-display max-lg:text-[1.75rem]">Painel</h1>
            <p className="text-meta text-muted-foreground">{casa.nome}</p>
          </div>
          <div className="hidden lg:block">
            <Carimbo linhas={["Hoje", dataDoCarimbo(casa.hoje)]} />
          </div>
        </div>
        <p className="max-w-prose rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
          Feche a janela e abra o seletor de Casa: “Convidar pessoas” fica no menu dele.
        </p>
      </div>
    </CascaDaCasa>
  );
}

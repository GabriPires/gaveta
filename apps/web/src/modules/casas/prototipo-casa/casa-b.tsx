// PROTÓTIPO (ticket #9), variante B, "Lista e painel": o desenho dos Convites, agora com as
// pessoas. A lista junta os Membros e os Convites; a primeira linha é a própria Casa. O que se
// escolhe abre no painel de 23rem, com as ações escritas por extenso. No celular, cada linha abre
// uma tela própria. A exclusão do acesso é uma tela com as Casas na lista e a senha no painel.
import type { Papel } from "@gaveta/shared";
import { cn } from "cn";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { Carimbo } from "@/components/carimbo";
import { Dia } from "@/components/dia";
import { Button } from "@/components/ui/button";
import { CascaDaCasa } from "@/modules/casas/prototipo-casa/casca";
import {
  type MembroFicticio,
  nomeDoPapel,
  type TelaDaCasa,
} from "@/modules/casas/prototipo-casa/dados";
import { type CasaFicticia, useCasaFicticia } from "@/modules/casas/prototipo-casa/estado";
import {
  Aviso,
  CampoDaSenha,
  ExclusaoDaCasa,
  FormularioDaCasa,
  horaNoFuso,
  Inicial,
  nomeDoFuso,
} from "@/modules/casas/prototipo-casa/pecas";

type Vista = "lista" | "casa" | "acesso" | (string & {});

const vistaInicial: Record<TelaDaCasa, Vista> = {
  membros: "lista",
  membro: "bruno",
  dados: "casa",
  sair: "ana",
  excluir: "casa",
  acesso: "acesso",
  "como-membro": "bruno",
};

const linha =
  "flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted max-lg:py-3.5 outline-none focus-visible:bg-muted";

function PainelDoMembro({ estado, membro }: { estado: CasaFicticia; membro: MembroFicticio }) {
  const [confirmando, setConfirmando] = useState(false);
  const souEu = membro.id === estado.eu.id;
  const ultimo = estado.isUltimo(membro.id);
  const acao = souEu ? "Sair da Casa" : "Remover da Casa";
  return (
    <div className="flex flex-col gap-6">
      <Aviso texto={estado.aviso} />
      <div className="flex flex-col gap-1">
        <h2 className="text-headline">{membro.nome}</h2>
        <p className="text-meta break-all text-muted-foreground">
          {membro.email}
          {souEu && " · você"}
        </p>
      </div>
      {estado.administro ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[0.9rem] font-[560]">Papel</legend>
          <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-input">
            {(["membro", "administrador"] as Papel[]).map((papel) => (
              <button
                key={papel}
                type="button"
                aria-pressed={membro.papel === papel}
                disabled={ultimo && papel === "membro"}
                onClick={() => estado.mudarPapel(membro.id, papel)}
                className="h-10 text-[0.95rem] not-first:border-l aria-pressed:bg-accent aria-pressed:font-[620] aria-pressed:text-accent-foreground disabled:text-muted-foreground max-lg:h-11"
              >
                {nomeDoPapel[papel]}
              </button>
            ))}
          </div>
          <p className="text-meta text-muted-foreground">
            {ultimo
              ? "É o único Administrador da Casa. Para mudar, torne outro Membro Administrador antes."
              : membro.papel === "administrador"
                ? "Vê e altera os registros, convida, remove e cuida da Casa."
                : "Vê e altera todos os registros da Casa."}
          </p>
        </fieldset>
      ) : (
        <p className="text-[0.95rem]">{nomeDoPapel[membro.papel]}</p>
      )}
      {(souEu || estado.administro) && !(souEu && ultimo) && (
        <div className="border-t pt-5">
          {confirmando ? (
            <div className="flex flex-col gap-3">
              <p className="text-[0.95rem]">
                {souEu
                  ? "Você deixa de ver os registros. Para voltar, precisa de um novo Convite."
                  : `${membro.nome} deixa de ver os registros. Os que essa pessoa criou continuam na Casa.`}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  className="h-10"
                  onClick={() => !souEu && estado.remover(membro.id)}
                >
                  {acao}
                </Button>
                <Button variant="ghost" className="h-10" onClick={() => setConfirmando(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="-ml-2.5 text-destructive"
              onClick={() => setConfirmando(true)}
            >
              {acao}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function PainelDaCasa({ estado, excluir }: { estado: CasaFicticia; excluir: boolean }) {
  const [excluindo, setExcluindo] = useState(excluir);
  return (
    <div className="flex flex-col gap-6">
      <Aviso texto={estado.aviso} />
      <h2 className="text-headline">{excluindo ? "Excluir a Casa" : "Nome e fuso"}</h2>
      {excluindo ? (
        <ExclusaoDaCasa estado={estado} onCancelar={() => setExcluindo(false)} />
      ) : (
        <>
          <FormularioDaCasa estado={estado} />
          <div className="border-t pt-5">
            <Button
              variant="ghost"
              className="-ml-2.5 text-destructive"
              onClick={() => setExcluindo(true)}
            >
              Excluir a Casa
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function ExclusaoDoAcesso({ estado, onAbrir }: { estado: CasaFicticia; onAbrir: () => void }) {
  const bloqueada = estado.saidas.some((s) => s.situacao === "ultimo-administrador");
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[1fr_23rem]">
      <div className="flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Excluir o acesso</h1>
          <p className="text-meta text-muted-foreground">
            o que acontece com cada Casa em que você está
          </p>
        </div>
        <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
          {estado.saidas.map((saida) => (
            <li
              key={saida.id}
              className="flex items-center justify-between gap-4 border-b px-4 py-3.5 last:border-0"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-[620]">{saida.nome}</span>
                <span className="text-meta text-muted-foreground">
                  {saida.situacao === "livre" && "Os outros Membros continuam nela."}
                  {saida.situacao === "sozinho" && "Só você está nela. Tudo é apagado junto."}
                  {saida.situacao === "ultimo-administrador" && "Falta outro Administrador."}
                </span>
              </span>
              {saida.situacao === "livre" && <span className="text-meta">Você sai</span>}
              {saida.situacao === "sozinho" && (
                <span className="shrink-0 text-meta font-[620] text-destructive">
                  Será excluída
                </span>
              )}
              {saida.situacao === "ultimo-administrador" && (
                <Button variant="outline" onClick={onAbrir}>
                  Promover alguém
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <aside className="border-l bg-card px-6 py-8 max-lg:border-0 max-lg:bg-transparent max-lg:px-4 max-lg:pt-0 lg:sticky lg:top-0 lg:h-svh">
        <div className="flex flex-col gap-5">
          <p className="text-[0.95rem]">
            Os registros que você criou continuam nas Casas, com o seu nome. O seu e-mail e a sua
            senha são apagados.
          </p>
          {bloqueada ? (
            <p className="text-meta text-muted-foreground">
              Resolva as Casas que faltam para continuar.
            </p>
          ) : (
            <>
              <CampoDaSenha />
              <Button variant="destructive" className="h-10 max-lg:h-11">
                Excluir o acesso e 1 Casa
              </Button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

export function CasaB({ tela }: { tela: TelaDaCasa }) {
  const estado = useCasaFicticia(tela);
  const [vista, setVista] = useState<Vista>(vistaInicial[tela]);
  const membro = estado.membros.find((m) => m.id === vista);
  const convite = estado.convites.find((c) => c.id === vista);
  const aberta = vista !== "lista" && (vista === "casa" || membro || convite);
  const abrir = (nova: Vista) => {
    estado.avisar(null);
    setVista(nova);
  };
  const escolhida = "bg-accent text-accent-foreground hover:bg-accent";
  return (
    <CascaDaCasa
      estado={estado}
      itens={[
        {
          nome: "Membros",
          icone: UsersIcon,
          ativo: vista !== "acesso",
          onClick: () => abrir("lista"),
        },
      ]}
      preferencias={vista === "acesso"}
      onPreferencias={() => abrir("acesso")}
      titulo={
        vista === "acesso"
          ? "Excluir o acesso"
          : vista === "casa"
            ? "Casa"
            : membro
              ? "Membro"
              : convite
                ? "Convite"
                : "Membros"
      }
      onVoltar={() => abrir("lista")}
    >
      {vista === "acesso" ? (
        <ExclusaoDoAcesso estado={estado} onAbrir={() => abrir("bruno")} />
      ) : (
        <div className="lg:grid lg:min-h-svh lg:grid-cols-[1fr_23rem]">
          <div
            className={cn(
              "flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8",
              aberta && "max-lg:hidden",
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-display max-lg:text-[1.75rem]">Membros</h1>
                <p className="text-meta text-muted-foreground">quem divide a {estado.casa.nome}</p>
              </div>
              {estado.administro && (
                <Button size="lg" className="h-10 max-lg:h-11">
                  Convidar
                </Button>
              )}
            </div>
            {!aberta && <Aviso texto={estado.aviso} />}
            <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
              {estado.membros.map((m) => (
                <li key={m.id} className="border-b last:border-0">
                  <button
                    type="button"
                    onClick={() => abrir(m.id)}
                    className={cn(linha, vista === m.id && escolhida)}
                  >
                    <Inicial nome={m.nome} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-[620]">{m.nome}</span>
                      <span className="truncate text-meta text-muted-foreground">
                        {m.id === estado.eu.id ? "você" : m.email}
                      </span>
                    </span>
                    <span className="text-meta">{nomeDoPapel[m.papel]}</span>
                  </button>
                </li>
              ))}
            </ul>
            {estado.administro && (
              <>
                <section className="flex flex-col gap-3">
                  <h2 className="text-title">Convites esperando resposta</h2>
                  <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
                    {estado.convites.map((c) => (
                      <li key={c.id} className="border-b last:border-0">
                        <button
                          type="button"
                          onClick={() => abrir(c.id)}
                          className={cn(linha, vista === c.id && escolhida)}
                        >
                          <Dia data={c.valeAte} className={cn(c.expirado && "opacity-50")} />
                          <span className="min-w-0 flex-1 truncate font-[620]">{c.email}</span>
                          {c.expirado && (
                            <Carimbo
                              linhas={["Expirou"]}
                              tinta="vermelha"
                              size="sm"
                              semente={c.id}
                            />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="flex flex-col gap-3">
                  <h2 className="text-title">A Casa</h2>
                  <button
                    type="button"
                    onClick={() => abrir("casa")}
                    className={cn(
                      linha,
                      "bg-card max-lg:-mx-4 max-lg:w-auto max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border",
                      vista === "casa" && escolhida,
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-[620]">{estado.casa.nome}</span>
                      <span className="text-meta text-muted-foreground">
                        fuso de {nomeDoFuso(estado.casa.fuso)}, agora {horaNoFuso(estado.casa.fuso)}
                      </span>
                    </span>
                    <span className="text-meta text-primary">Editar</span>
                  </button>
                </section>
              </>
            )}
          </div>
          <aside
            className={cn(
              "border-l bg-card px-6 py-8 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto",
              aberta ? "max-lg:border-0 max-lg:px-4 max-lg:py-6" : "max-lg:hidden",
            )}
          >
            {vista === "casa" ? (
              <PainelDaCasa estado={estado} excluir={tela === "excluir"} />
            ) : membro ? (
              <PainelDoMembro key={membro.id} estado={estado} membro={membro} />
            ) : convite ? (
              <div className="flex flex-col gap-4">
                <h2 className="text-headline break-all">{convite.email}</h2>
                <p className="text-meta text-muted-foreground">
                  o painel do Convite, como já é hoje
                </p>
              </div>
            ) : (
              <p className="text-meta text-muted-foreground">
                Escolha um Membro para ver o papel dele ou tirá-lo da Casa.
              </p>
            )}
          </aside>
        </div>
      )}
    </CascaDaCasa>
  );
}

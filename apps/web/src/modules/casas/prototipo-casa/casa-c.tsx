// PROTÓTIPO (ticket #9), variante C, "Gavetas da Casa": o caminho dos Bens (Cômodos → Bens),
// agora na administração. Uma coluna de 14rem com os assuntos, cada um com um resumo do que
// guarda, e o assunto aberto ao lado, sem painel. Os Membros vêm em dois grupos, pelo papel, com
// a ação escrita na linha. No celular, a primeira tela são as gavetas. As Preferências seguem o
// mesmo desenho, e a exclusão do acesso é uma lista de conferência, Casa por Casa.
import { cn } from "cn";
import { ChevronRightIcon, HouseIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CascaDaCasa } from "@/modules/casas/prototipo-casa/casca";
import type { MembroFicticio, TelaDaCasa } from "@/modules/casas/prototipo-casa/dados";
import { type CasaFicticia, useCasaFicticia } from "@/modules/casas/prototipo-casa/estado";
import {
  Aviso,
  CampoDaSenha,
  ExclusaoDaCasa,
  FormularioDaCasa,
  horaNoFuso,
  nomeDoFuso,
} from "@/modules/casas/prototipo-casa/pecas";

type Gaveta = "membros" | "convites" | "dados" | "sair" | "excluir" | "senha" | "acesso";

const gavetaInicial: Record<TelaDaCasa, Gaveta | null> = {
  membros: null,
  membro: "membros",
  dados: "dados",
  sair: "sair",
  excluir: "excluir",
  acesso: "acesso",
  "como-membro": null,
};

const primeiroNome = (membro: MembroFicticio) => membro.nome.split(" ")[0];

function GrupoDeMembros({
  estado,
  titulo,
  texto,
  papel,
  aberto,
}: {
  estado: CasaFicticia;
  titulo: string;
  texto: string;
  papel: MembroFicticio["papel"];
  aberto?: string;
}) {
  const [removendo, setRemovendo] = useState<string | null>(aberto ?? null);
  const doPapel = estado.membros.filter((m) => m.papel === papel);
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-title">{titulo}</h2>
        <p className="text-meta text-muted-foreground">{texto}</p>
      </div>
      {doPapel.length === 0 ? (
        <p className="text-meta text-muted-foreground">Ninguém ainda.</p>
      ) : (
        <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
          {doPapel.map((membro) => {
            const souEu = membro.id === estado.eu.id;
            const ultimo = estado.isUltimo(membro.id);
            return (
              <li key={membro.id} className="flex flex-col gap-3 border-b px-4 py-3 last:border-0">
                <div className="flex items-center gap-x-4 gap-y-2 max-lg:flex-wrap">
                  <span className="flex min-w-0 flex-1 flex-col max-lg:basis-full">
                    <span className="truncate font-[620]">
                      {membro.nome}
                      {souEu && <span className="font-normal text-muted-foreground"> (você)</span>}
                    </span>
                    <span className="truncate text-meta text-muted-foreground">{membro.email}</span>
                  </span>
                  {estado.administro &&
                    removendo !== membro.id &&
                    (ultimo ? (
                      <span className="text-meta text-muted-foreground">o único Administrador</span>
                    ) : (
                      <span className="flex gap-1">
                        <Button
                          variant="outline"
                          className="max-lg:h-11"
                          onClick={() =>
                            estado.mudarPapel(
                              membro.id,
                              papel === "membro" ? "administrador" : "membro",
                            )
                          }
                        >
                          {papel === "membro" ? "Tornar Administrador" : "Tornar Membro"}
                        </Button>
                        {!souEu && (
                          <Button
                            variant="ghost"
                            className="text-destructive max-lg:h-11"
                            onClick={() => setRemovendo(membro.id)}
                          >
                            Remover
                          </Button>
                        )}
                      </span>
                    ))}
                </div>
                {removendo === membro.id && (
                  <div className="flex flex-col gap-3">
                    <p className="text-[0.95rem]">
                      Remover da Casa? Os registros que {primeiroNome(membro)} criou continuam nela.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="destructive" onClick={() => estado.remover(membro.id)}>
                        Remover {primeiroNome(membro)}
                      </Button>
                      <Button variant="ghost" onClick={() => setRemovendo(null)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Conferencia({ estado, onAbrir }: { estado: CasaFicticia; onAbrir: () => void }) {
  const [confirmadas, setConfirmadas] = useState<string[]>([]);
  const pronta = estado.saidas.every(
    (s) => s.situacao === "livre" || (s.situacao === "sozinho" && confirmadas.includes(s.id)),
  );
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <p className="max-w-prose">
        Você sai de todas as Casas, e o seu e-mail e a sua senha são apagados. Os registros que você
        criou continuam nas Casas, com o seu nome.
      </p>
      <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
        {estado.saidas.map((saida) => (
          <li key={saida.id} className="border-b px-4 py-3.5 last:border-0">
            {saida.situacao === "sozinho" ? (
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-destructive"
                  checked={confirmadas.includes(saida.id)}
                  onChange={(event) =>
                    setConfirmadas(event.target.checked ? [...confirmadas, saida.id] : [])
                  }
                />
                <span className="flex flex-col">
                  <span className="font-[620]">Excluir também {saida.nome}</span>
                  <span className="text-meta text-muted-foreground">
                    Só você está nela. A Casa e todos os registros são apagados.
                  </span>
                </span>
              </label>
            ) : (
              <div className="flex items-start gap-3 pl-7">
                <span className="flex flex-1 flex-col items-start">
                  <span className="font-[620]">{saida.nome}</span>
                  <span className="text-meta text-muted-foreground">
                    {saida.situacao === "livre"
                      ? "Continua com os outros Membros."
                      : "Você é o único Administrador: torne outro Membro Administrador antes."}
                  </span>
                  {saida.situacao === "ultimo-administrador" && (
                    <Button variant="link" className="h-9 px-0" onClick={onAbrir}>
                      Abrir os Membros de {saida.nome}
                    </Button>
                  )}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="flex max-w-sm flex-col gap-4">
        <CampoDaSenha />
        <Button
          variant="destructive"
          className="h-10 self-start max-lg:h-11 max-lg:w-full"
          disabled={!pronta}
        >
          Excluir o meu acesso
        </Button>
      </div>
    </div>
  );
}

export function CasaC({ tela }: { tela: TelaDaCasa }) {
  const estado = useCasaFicticia(tela);
  const [gaveta, setGaveta] = useState<Gaveta | null>(gavetaInicial[tela]);
  const preferencias = gaveta === "acesso" || gaveta === "senha";
  const abrir = (nova: Gaveta | null) => {
    estado.avisar(null);
    setGaveta(nova);
  };

  const gavetas: { id: Gaveta; nome: string; resumo: string; perigo?: boolean }[] = preferencias
    ? [
        { id: "senha", nome: "Senha", resumo: "trocar a senha" },
        {
          id: "acesso",
          nome: "Excluir o acesso",
          resumo: `sair das ${estado.saidas.length} Casas`,
          perigo: true,
        },
      ]
    : [
        { id: "membros", nome: "Membros", resumo: estado.membros.map(primeiroNome).join(", ") },
        ...(estado.administro
          ? ([
              {
                id: "convites",
                nome: "Convites",
                resumo: `${estado.convites.length} esperando resposta`,
              },
              {
                id: "dados",
                nome: "Nome e fuso",
                resumo: `${nomeDoFuso(estado.casa.fuso)}, ${horaNoFuso(estado.casa.fuso)}`,
              },
            ] as const)
          : []),
        { id: "sair", nome: "Sair da Casa", resumo: "os registros continuam nela" },
        ...(estado.administro
          ? ([
              {
                id: "excluir",
                nome: "Excluir a Casa",
                resumo: "apaga tudo o que ela guarda",
                perigo: true,
              },
            ] as const)
          : []),
      ];
  // No desktop, uma gaveta está sempre aberta; no celular, a primeira tela são as gavetas.
  const aberta = gaveta ?? "membros";
  const titulo = gavetas.find((g) => g.id === aberta)?.nome ?? "Casa";

  return (
    <CascaDaCasa
      estado={estado}
      itens={[{ nome: "Casa", icone: HouseIcon, ativo: !preferencias, onClick: () => abrir(null) }]}
      preferencias={preferencias}
      onPreferencias={() => abrir("acesso")}
      titulo={gaveta ? titulo : estado.casa.nome}
      onVoltar={() => abrir(null)}
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[14rem_1fr]">
        <nav
          aria-label={preferencias ? "Preferências" : "A Casa"}
          className={cn(
            "flex flex-col max-lg:bg-card lg:border-r lg:px-3 lg:py-8",
            gaveta && "max-lg:hidden",
          )}
        >
          {gavetas.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => abrir(g.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 text-left hover:bg-muted max-lg:border-b lg:rounded-[0.2rem] lg:px-3 lg:py-2",
                aberta === g.id && "lg:bg-accent lg:text-accent-foreground",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span
                  className={cn("font-[620] lg:text-[0.95rem]", g.perigo && "text-destructive")}
                >
                  {g.nome}
                </span>
                <span className="truncate text-meta text-muted-foreground">{g.resumo}</span>
              </span>
              <ChevronRightIcon className="size-4 text-muted-foreground lg:hidden" />
            </button>
          ))}
        </nav>
        <div
          className={cn(
            "flex min-w-0 flex-col gap-7 px-4 py-6 lg:px-10 lg:py-8",
            !gaveta && "max-lg:hidden",
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-display max-lg:sr-only">{titulo}</h1>
            {aberta === "membros" && estado.administro && (
              <Button size="lg" className="h-10 max-lg:h-11 max-lg:w-full">
                Convidar
              </Button>
            )}
          </div>
          <Aviso texto={estado.aviso} />
          {aberta === "membros" && (
            <div className="flex max-w-3xl flex-col gap-8">
              <GrupoDeMembros
                estado={estado}
                papel="administrador"
                titulo="Administradores"
                texto="Convidam, removem e cuidam da Casa."
              />
              <GrupoDeMembros
                estado={estado}
                papel="membro"
                titulo="Membros"
                texto="Veem e alteram todos os registros."
                aberto={tela === "membro" ? "bruno" : undefined}
              />
            </div>
          )}
          {aberta === "convites" && (
            <p className="text-meta text-muted-foreground">a tela de Convites, como já é hoje</p>
          )}
          {aberta === "dados" && (
            <div className="max-w-md">
              <FormularioDaCasa estado={estado} />
            </div>
          )}
          {aberta === "sair" && (
            <div className="flex max-w-md flex-col gap-5">
              {estado.isUltimo(estado.eu.id) ? (
                <>
                  <p>
                    Você é o único Administrador. Para sair, torne outro Membro Administrador antes.
                  </p>
                  <Button
                    variant="outline"
                    className="h-10 self-start"
                    onClick={() => abrir("membros")}
                  >
                    Abrir os Membros
                  </Button>
                </>
              ) : (
                <>
                  <p>
                    Você deixa de ver os registros, e os que você criou continuam na Casa. Para
                    voltar, precisa de um novo Convite.
                  </p>
                  <Button variant="destructive" className="h-10 self-start max-lg:h-11">
                    Sair de {estado.casa.nome}
                  </Button>
                </>
              )}
            </div>
          )}
          {aberta === "excluir" && (
            <div className="max-w-md">
              <ExclusaoDaCasa estado={estado} />
            </div>
          )}
          {aberta === "senha" && (
            <p className="text-meta text-muted-foreground">a troca de senha, como já é hoje</p>
          )}
          {aberta === "acesso" && <Conferencia estado={estado} onAbrir={() => abrir("membros")} />}
        </div>
      </div>
    </CascaDaCasa>
  );
}

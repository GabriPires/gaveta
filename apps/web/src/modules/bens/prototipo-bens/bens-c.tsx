// PROTÓTIPO (ticket #10), variante C, "Gavetas por Cômodo": os Cômodos são o caminho até os
// Bens. No desktop, três colunas: os Cômodos (com criar, renomear e remover ali mesmo), os Bens
// do Cômodo escolhido e o painel de 23rem com o Bem ou o formulário, que já vem com o Cômodo.
// No celular, a primeira tela são os Cômodos como gavetas, com os primeiros Bens de cada uma;
// tocar abre os Bens daquele Cômodo, e as ações do Cômodo ficam no menu do cabeçalho.
import { cn } from "cn";
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  EllipsisIcon,
  PencilIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  botaoDoCabecalho,
  CabecalhoProprio,
  CascaDaCasa,
} from "@/modules/bens/prototipo-bens/casca";
import type { BemFicticio, TelaDosBens } from "@/modules/bens/prototipo-bens/dados";
import { type BensFicticios, useBensFicticios } from "@/modules/bens/prototipo-bens/estado";
import {
  CamposDoBem,
  frasesDaAutoria,
  lerDadosDoBem,
  marcaEModelo,
  NumeroDeSerie,
  reais,
} from "@/modules/bens/prototipo-bens/pecas";

/** A gaveta aberta: "todos", o id de um Cômodo, ou "nenhum". */
type Gaveta = string;

type Vista =
  | { tipo: "gavetas" }
  | { tipo: "gaveta" }
  | { tipo: "bem"; id: string }
  | { tipo: "novo" }
  | { tipo: "editar"; id: string };

function inicio(tela: TelaDosBens): { gaveta: Gaveta; vista: Vista } {
  if (tela === "detalhe") return { gaveta: "cozinha", vista: { tipo: "bem", id: "geladeira" } };
  if (tela === "novo") return { gaveta: "cozinha", vista: { tipo: "novo" } };
  if (tela === "editar") return { gaveta: "cozinha", vista: { tipo: "editar", id: "geladeira" } };
  if (tela === "comodos") return { gaveta: "cozinha", vista: { tipo: "gaveta" } };
  return { gaveta: "todos", vista: { tipo: "gavetas" } };
}

function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {texto}
    </p>
  );
}

const quantosBens = (n: number) => (n === 0 ? "vazio" : n === 1 ? "1 Bem" : `${n} Bens`);

/** "Geladeira duplex, Fogão 5 bocas e mais 1": o que tem na gaveta, sem abrir. */
function primeiros(bens: BemFicticio[]) {
  const nomes = bens.slice(0, 2).map((b) => b.nome);
  const resto = bens.length - nomes.length;
  return resto > 0 ? `${nomes.join(", ")} e mais ${resto}` : nomes.join(" e ");
}

function NovoComodo({
  estado,
  onCriado,
}: {
  estado: BensFicticios;
  onCriado: (id: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="flex h-11 w-full items-center gap-2 rounded-[0.2rem] border border-dashed border-input px-3 text-[0.9rem] font-[560] text-muted-foreground hover:border-primary hover:text-primary"
      >
        <PlusIcon className="size-4" />
        Novo Cômodo
      </button>
    );
  }
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const nome = String(new FormData(event.currentTarget).get("nome") ?? "").trim();
        if (!nome) return setAberto(false);
        const criado = estado.criarComodo(nome);
        if (criado === "repetido") return setErro("A Casa já tem um Cômodo com este nome.");
        setErro(null);
        setAberto(false);
        onCriado(criado.id);
      }}
    >
      <Input
        name="nome"
        aria-label="Nome do Cômodo"
        placeholder="Varanda"
        autoFocus
        className="h-10"
      />
      {erro && <p className="text-meta text-destructive">{erro}</p>}
      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Criar
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAberto(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

/** O título da gaveta aberta, com Renomear e Remover no menu quando é um Cômodo. */
function CabecaDaGaveta({
  estado,
  gaveta,
  onRemovido,
  onNovoBem,
}: {
  estado: BensFicticios;
  gaveta: Gaveta;
  onRemovido: () => void;
  onNovoBem: () => void;
}) {
  const [modo, setModo] = useState<"ver" | "renomear" | "remover">("ver");
  const [erro, setErro] = useState<string | null>(null);
  const comodo = estado.comodos.find((c) => c.id === gaveta);
  const nome = comodo?.nome ?? (gaveta === "nenhum" ? "Sem Cômodo" : "Todos os Bens");
  const n = gaveta === "todos" ? estado.bens.length : estado.quantos(comodo?.id ?? null);

  if (comodo && modo === "renomear") {
    return (
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const novo = String(new FormData(event.currentTarget).get("nome") ?? "").trim();
          if (!novo) return;
          if (estado.renomearComodo(comodo.id, novo) === "repetido") {
            return setErro("A Casa já tem um Cômodo com este nome.");
          }
          setErro(null);
          setModo("ver");
        }}
      >
        <div className="flex gap-2">
          <Input
            name="nome"
            aria-label="Novo nome do Cômodo"
            defaultValue={comodo.nome}
            autoFocus
            className="h-10 text-[1.1rem] font-[650]"
          />
          <Button type="submit" className="h-10">
            Salvar
          </Button>
          <Button type="button" variant="ghost" className="h-10" onClick={() => setModo("ver")}>
            Cancelar
          </Button>
        </div>
        {erro && <p className="text-meta text-destructive">{erro}</p>}
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:hidden">{nome}</h1>
          <p className="text-meta text-muted-foreground">{quantosBens(n)}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button size="lg" className="h-10 max-lg:hidden" onClick={onNovoBem}>
            {comodo ? `Novo Bem em ${comodo.nome}` : "Novo Bem"}
          </Button>
          {comodo && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Ações de ${comodo.nome}`}
                className="flex size-10 items-center justify-center rounded-lg hover:bg-muted"
              >
                <EllipsisIcon className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="min-h-10" onClick={() => setModo("renomear")}>
                    Renomear
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="min-h-10 text-destructive"
                    onClick={() => setModo("remover")}
                  >
                    Remover
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      {comodo && modo === "remover" && (
        <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
          <p className="text-[0.95rem]">
            Remover <strong className="font-[620]">{comodo.nome}</strong>?{" "}
            {n === 0
              ? "Não tem nenhum Bem nele."
              : `${n === 1 ? "O Bem dele vai" : `Os ${n} Bens dele vão`} para Sem Cômodo.`}
          </p>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              onClick={() => {
                estado.removerComodo(comodo.id);
                onRemovido();
              }}
            >
              Remover
            </Button>
            <Button variant="ghost" onClick={() => setModo("ver")}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function PainelDoBem({
  estado,
  bem,
  onEditar,
  onExcluido,
}: {
  estado: BensFicticios;
  bem: BemFicticio;
  onEditar: () => void;
  onExcluido: () => void;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const comodo = estado.comodoDe(bem);
  return (
    <div className="flex flex-col gap-6">
      <Aviso texto={estado.aviso} />
      <div className="flex flex-col gap-1.5">
        <h2 className="text-headline text-balance max-lg:text-[1.6rem]">{bem.nome}</h2>
        <div className="flex flex-col text-meta text-muted-foreground">
          {frasesDaAutoria(bem.autoria).map((frase) => (
            <span key={frase}>{frase}</span>
          ))}
        </div>
      </div>
      <dl className="flex flex-col divide-y rounded-[0.2rem] bg-background ring-1 ring-border">
        {(
          [
            ["Cômodo", comodo?.nome ?? "Sem Cômodo"],
            ["Marca e modelo", marcaEModelo(bem) || "—"],
            [
              "Número de série",
              bem.numeroDeSerie ? <NumeroDeSerie key="serie" valor={bem.numeroDeSerie} /> : "—",
            ],
            ["Valor", bem.valor === null ? "—" : reais(bem.valor)],
          ] as [string, React.ReactNode][]
        ).map(([rotulo, valor]) => (
          <div key={rotulo} className="flex flex-col gap-0.5 px-4 py-2.5">
            <dt className="text-label text-muted-foreground">{rotulo}</dt>
            <dd className="text-[0.95rem]">{valor}</dd>
          </div>
        ))}
      </dl>
      {confirmando ? (
        <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
          <p className="text-[0.95rem]">
            Excluir <strong className="font-[620]">{bem.nome}</strong> de vez? Não tem volta.
          </p>
          <div className="flex gap-2">
            <Button variant="destructive" onClick={onExcluido}>
              Excluir
            </Button>
            <Button variant="ghost" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            className="h-10 flex-1 max-lg:h-11"
            onClick={onEditar}
          >
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="h-10 text-destructive max-lg:h-11"
            onClick={() => setConfirmando(true)}
          >
            Excluir
          </Button>
        </div>
      )}
    </div>
  );
}

export function BensC({ tela }: { tela: TelaDosBens }) {
  const estado = useBensFicticios(tela);
  const comeco = inicio(tela);
  const [gaveta, setGaveta] = useState<Gaveta>(comeco.gaveta);
  const [vista, setVista] = useState<Vista>(comeco.vista);
  const ir = (proxima: Vista) => {
    estado.setAviso(null);
    setVista(proxima);
  };
  const abrirGaveta = (proxima: Gaveta) => {
    setGaveta(proxima);
    ir({ tipo: "gaveta" });
  };

  const bensDaGaveta = estado.doFiltro(gaveta);
  const comodoDaGaveta = estado.comodos.find((c) => c.id === gaveta);
  const aberto =
    vista.tipo === "bem" || vista.tipo === "editar"
      ? estado.bens.find((b) => b.id === vista.id)
      : undefined;
  const emCadastro = vista.tipo === "novo" || vista.tipo === "editar";
  const nomeDaGaveta =
    comodoDaGaveta?.nome ?? (gaveta === "nenhum" ? "Sem Cômodo" : "Todos os Bens");

  const gavetas = [
    { id: "todos", nome: "Todos os Bens", bens: estado.bens },
    ...estado.comodos.map((c) => ({ id: c.id, nome: c.nome, bens: estado.doFiltro(c.id) })),
    ...(estado.quantos(null) > 0
      ? [{ id: "nenhum", nome: "Sem Cômodo", bens: estado.doFiltro("nenhum") }]
      : []),
  ];

  const botao = (rotulo: string, para: Vista, icone: React.ReactNode) => (
    <button type="button" aria-label={rotulo} className={botaoDoCabecalho} onClick={() => ir(para)}>
      {icone}
    </button>
  );
  const cabecalhoCelular =
    vista.tipo === "gaveta" ? (
      <CabecalhoProprio
        voltar={botao("Voltar para os Cômodos", { tipo: "gavetas" }, <ArrowLeftIcon />)}
        titulo={nomeDaGaveta}
      />
    ) : vista.tipo === "bem" ? (
      <CabecalhoProprio
        voltar={botao(`Voltar para ${nomeDaGaveta}`, { tipo: "gaveta" }, <ArrowLeftIcon />)}
        titulo={nomeDaGaveta}
      />
    ) : emCadastro ? (
      <CabecalhoProprio
        voltar={botao(
          "Cancelar",
          aberto ? { tipo: "bem", id: aberto.id } : { tipo: "gaveta" },
          <XIcon />,
        )}
        titulo={vista.tipo === "novo" ? "Novo Bem" : "Editar Bem"}
      />
    ) : undefined;

  const formulario = emCadastro && (
    <form
      id="formulario-c"
      key={`${vista.tipo}-${gaveta}`}
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const dados = lerDadosDoBem(event.currentTarget);
        if (!dados) return;
        if (aberto) {
          estado.editar(aberto.id, dados);
          setVista({ tipo: "bem", id: aberto.id });
        } else {
          setVista({ tipo: "bem", id: estado.cadastrar(dados).id });
        }
      }}
    >
      <div className="flex items-start justify-between gap-3 max-lg:hidden">
        <h2 className="text-headline">{aberto ? "Editar Bem" : "Novo Bem"}</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Fechar"
          onClick={() => ir(aberto ? { tipo: "bem", id: aberto.id } : { tipo: "gaveta" })}
        >
          <XIcon />
        </Button>
      </div>
      <CamposDoBem
        bem={aberto}
        comodos={estado.comodos}
        comodoInicial={comodoDaGaveta?.id ?? null}
        idPrefixo="c"
      />
      <Button type="submit" size="lg" className="h-10 max-lg:hidden">
        {aberto ? "Salvar alterações" : "Cadastrar Bem"}
      </Button>
    </form>
  );

  return (
    <CascaDaCasa
      itens={[
        {
          nome: "Bens",
          icone: ArmchairIcon,
          ativo: true,
          onClick: () => abrirGaveta("todos"),
        },
      ]}
      cabecalhoCelular={cabecalhoCelular}
      barraInferior={!emCadastro}
      onBens={() => ir({ tipo: "gavetas" })}
      onRegistrar={() => ir({ tipo: "novo" })}
      rodapeCelular={
        emCadastro ? (
          <Button type="submit" form="formulario-c" size="lg" className="h-11 w-full">
            {vista.tipo === "novo" ? "Cadastrar Bem" : "Salvar alterações"}
          </Button>
        ) : undefined
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[14rem_minmax(0,1fr)_23rem]">
        {/* As gavetas: no desktop, a primeira coluna; no celular, a primeira tela. */}
        <div
          className={cn(
            "flex flex-col gap-4 px-4 py-6 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-r lg:px-3 lg:py-7",
            vista.tipo !== "gavetas" && "max-lg:hidden",
          )}
        >
          <div className="flex items-baseline justify-between lg:px-2">
            <h2 className="text-[1.75rem] font-[720] lg:text-title">
              <span className="lg:hidden">Bens</span>
              <span className="max-lg:hidden">Cômodos</span>
            </h2>
            <span className="text-[0.9rem] text-muted-foreground lg:hidden">por Cômodo</span>
          </div>
          {vista.tipo === "gavetas" && (
            <div className="lg:hidden">
              <Aviso texto={estado.aviso} />
            </div>
          )}
          <ul className="flex flex-col max-lg:-mx-4 max-lg:border-y max-lg:bg-card">
            {gavetas.map((g) => (
              <li key={g.id} className="max-lg:border-b max-lg:last:border-0">
                <button
                  type="button"
                  onClick={() => abrirGaveta(g.id)}
                  aria-current={gaveta === g.id ? "true" : undefined}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted lg:h-10 lg:rounded-md lg:px-2 lg:py-0 lg:aria-current:bg-accent lg:aria-current:text-accent-foreground"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn(
                        "truncate font-[620] lg:font-[560]",
                        g.id === "todos" && "lg:font-[650]",
                      )}
                    >
                      {g.nome}
                    </span>
                    <span className="truncate text-meta text-muted-foreground lg:hidden">
                      {g.id === "todos" ? quantosBens(g.bens.length) : primeiros(g.bens) || "vazio"}
                    </span>
                  </span>
                  <span className="text-[0.85rem] text-muted-foreground max-lg:hidden">
                    {g.bens.length}
                  </span>
                  <ChevronRightIcon className="size-4 text-muted-foreground lg:hidden" />
                </button>
              </li>
            ))}
          </ul>
          <div className="lg:px-0">
            <NovoComodo estado={estado} onCriado={(id) => setGaveta(id)} />
          </div>
          {estado.comodos.length === 0 && (
            <p className="text-meta text-muted-foreground lg:px-2">
              Crie os lugares da Casa (Cozinha, Sala, Lavanderia) para guardar cada Bem na sua
              gaveta.
            </p>
          )}
        </div>

        {/* Os Bens da gaveta aberta. */}
        <div
          className={cn(
            "flex flex-col gap-5 px-4 py-6 lg:px-8 lg:py-8",
            vista.tipo !== "gaveta" && "max-lg:hidden",
          )}
        >
          <CabecaDaGaveta
            key={gaveta}
            estado={estado}
            gaveta={gaveta}
            onRemovido={() => setGaveta("todos")}
            onNovoBem={() => ir({ tipo: "novo" })}
          />
          {vista.tipo === "gaveta" && (
            <div className="lg:hidden">
              <Aviso texto={estado.aviso} />
            </div>
          )}
          {bensDaGaveta.length === 0 ? (
            <p className="max-w-prose text-meta text-muted-foreground">
              {estado.bens.length === 0
                ? "Nenhum Bem cadastrado. Comece pelos que mais dão trabalho quando quebram: geladeira, máquina de lavar, ar-condicionado."
                : `Nenhum Bem em ${nomeDaGaveta}.`}
            </p>
          ) : (
            <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
              {bensDaGaveta.map((bem) => (
                <li key={bem.id} className="border-b last:border-0">
                  <button
                    type="button"
                    onClick={() => ir({ tipo: "bem", id: bem.id })}
                    aria-current={aberto?.id === bem.id ? "true" : undefined}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-muted aria-current:bg-accent aria-current:text-accent-foreground max-lg:py-3.5"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-[620]">{bem.nome}</span>
                      <span className="truncate text-meta text-muted-foreground">
                        {[
                          gaveta === "todos" ? (estado.comodoDe(bem)?.nome ?? "Sem Cômodo") : null,
                          marcaEModelo(bem),
                        ]
                          .filter(Boolean)
                          .join(" · ") || "sem marca nem modelo"}
                      </span>
                    </span>
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground lg:hidden" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* O Bem, ou o formulário. */}
        <aside
          className={cn(
            "border-l bg-card px-6 py-8 max-lg:bg-transparent lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto",
            vista.tipo === "bem" || emCadastro
              ? "max-lg:border-0 max-lg:px-4 max-lg:py-6"
              : "max-lg:hidden",
          )}
        >
          {vista.tipo === "bem" && aberto ? (
            <PainelDoBem
              key={aberto.id}
              estado={estado}
              bem={aberto}
              onEditar={() => ir({ tipo: "editar", id: aberto.id })}
              onExcluido={() => {
                estado.excluir(aberto.id);
                setVista({ tipo: "gaveta" });
              }}
            />
          ) : (
            formulario || (
              <p className="text-meta text-muted-foreground">
                {estado.bens.length === 0
                  ? "Escolha um Cômodo e cadastre o primeiro Bem dele."
                  : "Escolha um Bem para ver a identificação dele e quem cadastrou."}
              </p>
            )
          )}
        </aside>
      </div>
    </CascaDaCasa>
  );
}

// PROTÓTIPO (ticket #10), variante A, "Lista e detalhe": o desenho do ticket #4. No desktop, a
// lista de 19rem à esquerda com o filtro de Cômodo, e o Bem, o formulário ou os Cômodos ao lado;
// Novo Bem na lateral, onde a Nova Compra vai ficar. No celular, a lista com os Cômodos em fichas
// que rolam de lado, e o Bem, o formulário e os Cômodos como telas próprias.
import { cn } from "cn";
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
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
  metaDoBem,
  NumeroDeSerie,
  reais,
} from "@/modules/bens/prototipo-bens/pecas";

type Vista =
  | { tipo: "lista" }
  | { tipo: "bem"; id: string }
  | { tipo: "novo" }
  | { tipo: "editar"; id: string }
  | { tipo: "comodos" };

function vistaInicial(tela: TelaDosBens): Vista {
  if (tela === "detalhe") return { tipo: "bem", id: "geladeira" };
  if (tela === "novo") return { tipo: "novo" };
  if (tela === "editar") return { tipo: "editar", id: "geladeira" };
  if (tela === "comodos") return { tipo: "comodos" };
  return { tipo: "lista" };
}

function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {texto}
    </p>
  );
}

function DetalheDoBem({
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
  const meta = [comodo?.nome, marcaEModelo(bem)].filter(Boolean).join(" · ");
  const linhas: [string, React.ReactNode][] = [
    ["Marca", bem.marca ?? "—"],
    ["Modelo", bem.modelo ?? "—"],
    ["Série", bem.numeroDeSerie ? <NumeroDeSerie key="serie" valor={bem.numeroDeSerie} /> : "—"],
    ["Cômodo", comodo?.nome ?? "Sem Cômodo"],
    ["Valor", bem.valor === null ? "—" : reais(bem.valor)],
  ];
  return (
    <div className="flex flex-col gap-7 lg:gap-8">
      <Aviso texto={estado.aviso} />
      <header className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-[1.6rem] leading-tight font-[720] text-balance lg:text-[1.9rem]">
            {bem.nome}
          </h1>
          {meta && <p className="text-[0.9rem] text-muted-foreground">{meta}</p>}
        </div>
        {confirmando ? (
          <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3 lg:max-w-md">
            <p className="text-[0.95rem]">
              Excluir <strong className="font-[620]">{bem.nome}</strong> de vez? O cadastro some da
              Casa e não tem volta.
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
            <Button variant="outline" className="h-9 max-lg:h-11 max-lg:flex-1" onClick={onEditar}>
              <PencilIcon data-icon="inline-start" />
              Editar
            </Button>
            <Button
              variant="ghost"
              className="h-9 text-destructive max-lg:h-11"
              onClick={() => setConfirmando(true)}
            >
              Excluir
            </Button>
          </div>
        )}
      </header>
      <div className="grid gap-7 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="text-title">Identificação</h2>
          <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 rounded-[0.2rem] bg-card px-4 py-3 text-[0.94rem] ring-1 ring-border">
            {linhas.map(([rotulo, valor]) => (
              <div key={rotulo} className="contents">
                <dt className="text-muted-foreground">{rotulo}</dt>
                <dd className="min-w-0">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <div className="flex flex-col gap-0.5 text-[0.82rem] text-muted-foreground">
        {frasesDaAutoria(bem.autoria).map((frase) => (
          <p key={frase}>{frase}</p>
        ))}
      </div>
    </div>
  );
}

function FormularioDoBem({
  estado,
  bem,
  onSalvo,
  onCancelar,
}: {
  estado: BensFicticios;
  bem?: BemFicticio;
  onSalvo: (id: string) => void;
  onCancelar: () => void;
}) {
  return (
    <form
      id="formulario-a"
      className="flex max-w-2xl flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const dados = lerDadosDoBem(event.currentTarget);
        if (!dados) return;
        if (bem) {
          estado.editar(bem.id, dados);
          onSalvo(bem.id);
        } else {
          onSalvo(estado.cadastrar(dados).id);
        }
      }}
    >
      <div className="flex flex-col gap-1 max-lg:hidden">
        <h1 className="text-display">{bem ? `Editar ${bem.nome}` : "Novo Bem"}</h1>
        <p className="text-meta text-muted-foreground">
          {bem ? "as mudanças ficam com o seu nome" : "um Bem que não veio de uma Compra"}
        </p>
      </div>
      <CamposDoBem bem={bem} comodos={estado.comodos} duasColunas idPrefixo="a" />
      <div className="flex gap-2 max-lg:hidden">
        <Button type="submit" size="lg" className="h-10">
          {bem ? "Salvar alterações" : "Cadastrar Bem"}
        </Button>
        <Button type="button" variant="ghost" size="lg" className="h-10" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

function Comodos({ estado }: { estado: BensFicticios }) {
  const [novo, setNovo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [renomeando, setRenomeando] = useState<string | null>(null);
  const [removendo, setRemovendo] = useState<string | null>(null);
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1 max-lg:hidden">
        <h1 className="text-display">Cômodos</h1>
        <p className="text-meta text-muted-foreground">onde os Bens da Casa ficam</p>
      </div>
      <Aviso texto={estado.aviso} />
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!novo.trim()) return;
          const criado = estado.criarComodo(novo);
          if (criado === "repetido") return setErro("A Casa já tem um Cômodo com este nome.");
          setNovo("");
          setErro(null);
        }}
      >
        <Input
          aria-label="Novo Cômodo"
          placeholder="Novo Cômodo, como Varanda"
          value={novo}
          onChange={(event) => setNovo(event.target.value)}
          className="h-10"
        />
        <Button type="submit" variant="outline" className="h-10">
          Criar
        </Button>
      </form>
      {erro && <p className="-mt-4 text-meta text-destructive">{erro}</p>}
      {estado.comodos.length === 0 ? (
        <p className="text-meta text-muted-foreground">
          Nenhum Cômodo ainda. Crie os lugares da Casa (Cozinha, Sala, Lavanderia) para dizer onde
          cada Bem fica.
        </p>
      ) : (
        <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
          {estado.comodos.map((comodo) => {
            const n = estado.quantos(comodo.id);
            return (
              <li key={comodo.id} className="border-b px-4 py-3 last:border-0">
                {renomeando === comodo.id ? (
                  <form
                    className="flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const nome = String(new FormData(event.currentTarget).get("nome") ?? "");
                      if (nome.trim() && estado.renomearComodo(comodo.id, nome) === "ok") {
                        setRenomeando(null);
                      }
                    }}
                  >
                    <Input
                      name="nome"
                      aria-label={`Novo nome de ${comodo.nome}`}
                      defaultValue={comodo.nome}
                      autoFocus
                      className="h-9"
                    />
                    <Button type="submit" className="h-9">
                      Salvar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-9"
                      onClick={() => setRenomeando(null)}
                    >
                      Cancelar
                    </Button>
                  </form>
                ) : removendo === comodo.id ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-[0.95rem]">
                      Remover <strong className="font-[620]">{comodo.nome}</strong>?{" "}
                      {n === 0
                        ? "Nenhum Bem fica nele."
                        : `${n === 1 ? "O Bem dele fica" : `Os ${n} Bens dele ficam`} sem Cômodo.`}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        onClick={() => {
                          estado.removerComodo(comodo.id);
                          setRemovendo(null);
                        }}
                      >
                        Remover
                      </Button>
                      <Button variant="ghost" onClick={() => setRemovendo(null)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-[620]">{comodo.nome}</span>
                      <span className="text-meta text-muted-foreground">
                        {n === 0 ? "nenhum Bem" : n === 1 ? "1 Bem" : `${n} Bens`}
                      </span>
                    </span>
                    <span className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setRenomeando(comodo.id)}>
                        Renomear
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => setRemovendo(comodo.id)}
                      >
                        Remover
                      </Button>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const fichaDoFiltro =
  "flex h-9 shrink-0 items-center rounded-full border px-3.5 text-[0.9rem] font-[560] whitespace-nowrap";

export function BensA({ tela }: { tela: TelaDosBens }) {
  const estado = useBensFicticios(tela);
  const [vista, setVista] = useState<Vista>(vistaInicial(tela));
  const [filtro, setFiltro] = useState("todos");
  const ir = (proxima: Vista) => {
    estado.setAviso(null);
    setVista(proxima);
  };

  const bens = estado.doFiltro(filtro);
  const aberto =
    vista.tipo === "bem" || vista.tipo === "editar"
      ? estado.bens.find((b) => b.id === vista.id)
      : undefined;
  const emCadastro = vista.tipo === "novo" || vista.tipo === "editar";
  const naLista = vista.tipo === "lista";

  const voltar = (
    <button
      type="button"
      aria-label="Voltar"
      className={botaoDoCabecalho}
      onClick={() => ir({ tipo: "lista" })}
    >
      <ArrowLeftIcon />
    </button>
  );
  const cabecalhoCelular =
    vista.tipo === "bem" ? (
      <CabecalhoProprio voltar={voltar} titulo="Bem" />
    ) : emCadastro ? (
      <CabecalhoProprio
        voltar={
          <button
            type="button"
            aria-label="Cancelar"
            className={botaoDoCabecalho}
            onClick={() => ir(aberto ? { tipo: "bem", id: aberto.id } : { tipo: "lista" })}
          >
            <XIcon />
          </button>
        }
        titulo={vista.tipo === "novo" ? "Novo Bem" : "Editar Bem"}
      />
    ) : vista.tipo === "comodos" ? (
      <CabecalhoProprio voltar={voltar} titulo="Cômodos" />
    ) : undefined;

  const opcoesDoFiltro = [
    { valor: "todos", nome: "Todos" },
    ...estado.comodos.map((c) => ({ valor: c.id, nome: c.nome })),
    { valor: "nenhum", nome: "Sem Cômodo" },
  ];

  return (
    <CascaDaCasa
      itens={[
        { nome: "Bens", icone: ArmchairIcon, ativo: true, onClick: () => ir({ tipo: "lista" }) },
      ]}
      acaoDaLateral={
        <Button size="lg" className="h-10" onClick={() => ir({ tipo: "novo" })}>
          Novo Bem
        </Button>
      }
      cabecalhoCelular={cabecalhoCelular}
      barraInferior={!emCadastro}
      onBens={() => ir({ tipo: "lista" })}
      onRegistrar={() => ir({ tipo: "novo" })}
      rodapeCelular={
        emCadastro ? (
          <Button type="submit" form="formulario-a" size="lg" className="h-11 w-full">
            {vista.tipo === "novo" ? "Cadastrar Bem" : "Salvar alterações"}
          </Button>
        ) : undefined
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div
          className={cn(
            "flex flex-col lg:sticky lg:top-0 lg:h-svh lg:border-r lg:bg-card",
            !naLista && "max-lg:hidden",
          )}
        >
          <div className="flex flex-col gap-3 px-4 pt-6 pb-4 lg:border-b lg:px-5 lg:pt-7">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[1.75rem] font-[720] lg:text-headline">Bens</h2>
              <span className="text-[0.9rem] text-muted-foreground">
                {estado.bens.length === 1 ? "1 na Casa" : `${estado.bens.length} na Casa`}
              </span>
            </div>
            <div className="hidden gap-2 lg:flex">
              <NativeSelect
                aria-label="Cômodo"
                value={filtro}
                onChange={(event) => setFiltro(event.target.value)}
                className="flex-1 [&_select]:h-9"
              >
                {opcoesDoFiltro.map((opcao) => (
                  <NativeSelectOption key={opcao.valor} value={opcao.valor}>
                    {opcao.valor === "todos" ? "Todos os Cômodos" : opcao.nome}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Button
                variant="outline"
                size="icon"
                aria-label="Cômodos da Casa"
                className="size-9"
                onClick={() => ir({ tipo: "comodos" })}
              >
                <Settings2Icon />
              </Button>
            </div>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
              {opcoesDoFiltro.map((opcao) => (
                <button
                  type="button"
                  key={opcao.valor}
                  onClick={() => setFiltro(opcao.valor)}
                  className={cn(
                    fichaDoFiltro,
                    filtro === opcao.valor
                      ? "border-transparent bg-accent text-accent-foreground"
                      : "bg-card",
                  )}
                >
                  {opcao.nome}
                </button>
              ))}
              <button
                type="button"
                onClick={() => ir({ tipo: "comodos" })}
                className={cn(fichaDoFiltro, "gap-1.5 border-dashed text-muted-foreground")}
              >
                <Settings2Icon className="size-4" />
                Cômodos
              </button>
            </div>
          </div>
          {naLista && estado.aviso && (
            <div className="px-4 pb-3 lg:hidden">
              <Aviso texto={estado.aviso} />
            </div>
          )}
          {estado.bens.length === 0 ? (
            <p className="px-4 py-2 text-meta text-muted-foreground lg:px-5">
              Nenhum Bem cadastrado. Comece pelos que mais dão trabalho quando quebram: geladeira,
              máquina de lavar, ar-condicionado.
            </p>
          ) : bens.length === 0 ? (
            <p className="px-4 py-2 text-meta text-muted-foreground lg:px-5">
              Nenhum Bem neste Cômodo.
            </p>
          ) : (
            <ul className="bg-card max-lg:border-y lg:flex-1 lg:overflow-y-auto">
              {bens.map((bem) => (
                <li key={bem.id}>
                  <button
                    type="button"
                    onClick={() => ir({ tipo: "bem", id: bem.id })}
                    aria-current={aberto?.id === bem.id ? "page" : undefined}
                    className="flex w-full items-center justify-between gap-3 border-b px-4 py-3.5 text-left last:border-0 hover:bg-muted aria-[current=page]:bg-accent lg:px-5 lg:py-3"
                  >
                    <span className="min-w-0">
                      <span className="block font-[600] text-pretty">{bem.nome}</span>
                      <span className="block truncate text-[0.85rem] text-muted-foreground">
                        {metaDoBem(bem, estado.comodoDe(bem))}
                      </span>
                    </span>
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground lg:hidden" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={cn("px-4 py-6 lg:px-8 lg:py-8", naLista && "max-lg:hidden")}>
          {vista.tipo === "bem" && aberto ? (
            <DetalheDoBem
              key={aberto.id}
              estado={estado}
              bem={aberto}
              onEditar={() => ir({ tipo: "editar", id: aberto.id })}
              onExcluido={() => {
                estado.excluir(aberto.id);
                setVista({ tipo: "lista" });
              }}
            />
          ) : emCadastro ? (
            <FormularioDoBem
              key={vista.tipo}
              estado={estado}
              bem={aberto}
              onSalvo={(id) => setVista({ tipo: "bem", id })}
              onCancelar={() => ir(aberto ? { tipo: "bem", id: aberto.id } : { tipo: "lista" })}
            />
          ) : vista.tipo === "comodos" ? (
            <Comodos estado={estado} />
          ) : (
            <div className="flex max-w-md flex-col gap-3 pt-2">
              <Aviso texto={estado.aviso} />
              <p className="text-meta text-muted-foreground">
                {estado.bens.length === 0
                  ? "Cadastre um Bem pelo botão Novo Bem, na lateral. Antes, se quiser, monte os Cômodos da Casa."
                  : "Escolha um Bem na lista para ver a identificação dele, quem cadastrou e quem alterou."}
              </p>
            </div>
          )}
        </div>
      </div>
    </CascaDaCasa>
  );
}

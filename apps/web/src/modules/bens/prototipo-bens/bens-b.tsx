// PROTÓTIPO (ticket #10), variante B, "Livro dos Bens": no desktop, os Bens numa tabela de
// livro-caixa, agrupados por Cômodo, com a soma dos valores no pé, a alternância de Cômodos em
// cima e o painel de 23rem com o Bem escolhido ou o formulário, como os Convites. Os Cômodos são
// uma seção própria da lateral, no mesmo desenho de lista e painel. No celular, a lista agrupada
// com o filtro num seletor, e os Cômodos por um atalho no topo da lista.
import { cn } from "cn";
import { ArmchairIcon, ArrowLeftIcon, DoorOpenIcon, PencilIcon, XIcon } from "lucide-react";
import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  botaoDoCabecalho,
  CabecalhoProprio,
  CascaDaCasa,
} from "@/modules/bens/prototipo-bens/casca";
import type { BemFicticio, ComodoFicticio, TelaDosBens } from "@/modules/bens/prototipo-bens/dados";
import { type BensFicticios, useBensFicticios } from "@/modules/bens/prototipo-bens/estado";
import {
  CamposDoBem,
  instante,
  lerDadosDoBem,
  marcaEModelo,
  NumeroDeSerie,
  reais,
} from "@/modules/bens/prototipo-bens/pecas";

type Vista =
  | { tipo: "lista" }
  | { tipo: "bem"; id: string }
  | { tipo: "novo" }
  | { tipo: "editar"; id: string }
  | { tipo: "comodos" }
  | { tipo: "comodo"; id: string }
  | { tipo: "novo-comodo" };

function vistaInicial(tela: TelaDosBens): Vista {
  if (tela === "detalhe") return { tipo: "bem", id: "geladeira" };
  if (tela === "novo") return { tipo: "novo" };
  if (tela === "editar") return { tipo: "editar", id: "geladeira" };
  if (tela === "comodos") return { tipo: "comodo", id: "cozinha" };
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

const quantosBens = (n: number) => (n === 0 ? "nenhum Bem" : n === 1 ? "1 Bem" : `${n} Bens`);

/** Os Bens agrupados por Cômodo, na ordem dos Cômodos, com os sem Cômodo no fim. */
function grupos(estado: BensFicticios, bens: BemFicticio[]) {
  const porComodo: { comodo: ComodoFicticio | null; bens: BemFicticio[] }[] = [
    ...estado.comodos.map((comodo) => ({
      comodo,
      bens: bens.filter((b) => b.comodoId === comodo.id),
    })),
    { comodo: null, bens: bens.filter((b) => b.comodoId === null) },
  ];
  return porComodo.filter((grupo) => grupo.bens.length > 0);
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
  const identificacao: [string, React.ReactNode][] = [
    ["Marca", bem.marca ?? "—"],
    ["Modelo", bem.modelo ?? "—"],
    ["Série", bem.numeroDeSerie ? <NumeroDeSerie key="serie" valor={bem.numeroDeSerie} /> : "—"],
    ["Cômodo", comodo?.nome ?? "Sem Cômodo"],
    ["Valor", bem.valor === null ? "—" : reais(bem.valor)],
  ];
  const { autoria } = bem;
  return (
    <div className="flex flex-col gap-6">
      <Aviso texto={estado.aviso} />
      <div className="flex flex-col gap-1">
        <h2 className="text-headline text-balance max-lg:text-[1.6rem]">{bem.nome}</h2>
        <p className="text-meta text-muted-foreground">{comodo?.nome ?? "sem Cômodo"}</p>
      </div>
      <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 text-[0.95rem]">
        {identificacao.map(([rotulo, valor]) => (
          <div key={rotulo} className="contents">
            <dt className="text-muted-foreground">{rotulo}</dt>
            <dd className="min-w-0">{valor}</dd>
          </div>
        ))}
      </dl>
      <section className="flex flex-col gap-2 border-t pt-5">
        <h3 className="text-title">Registro</h3>
        <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 text-[0.95rem]">
          <dt className="text-muted-foreground">Cadastrado</dt>
          <dd>
            {autoria.criadoPor}
            <span className="block text-meta text-muted-foreground">
              {instante(autoria.criadoEm)}
            </span>
          </dd>
          <dt className="text-muted-foreground">Alterado</dt>
          <dd>
            {autoria.alteradoPor}
            <span className="block text-meta text-muted-foreground">
              {instante(autoria.alteradoEm)}
            </span>
          </dd>
        </dl>
      </section>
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
        <div className="flex flex-col gap-2">
          <Button variant="outline" size="lg" className="h-10" onClick={onEditar}>
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>
          <Button
            variant="ghost"
            className="self-start text-destructive"
            onClick={() => setConfirmando(true)}
          >
            Excluir o Bem
          </Button>
        </div>
      )}
    </div>
  );
}

function FormularioDoBem({
  estado,
  bem,
  onSalvo,
  onFechar,
}: {
  estado: BensFicticios;
  bem?: BemFicticio;
  onSalvo: (id: string) => void;
  onFechar: () => void;
}) {
  return (
    <form
      id="formulario-b"
      className="flex flex-col gap-5"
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
      <div className="flex items-start justify-between gap-3 max-lg:hidden">
        <div className="flex flex-col gap-1">
          <h2 className="text-headline">{bem ? "Editar Bem" : "Novo Bem"}</h2>
          <p className="text-meta text-muted-foreground">
            {bem ? bem.nome : "sem Compra: presente, ou veio com o imóvel"}
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Fechar" onClick={onFechar}>
          <XIcon />
        </Button>
      </div>
      <CamposDoBem bem={bem} comodos={estado.comodos} idPrefixo="b" />
      <Button type="submit" size="lg" className="h-10 max-lg:hidden">
        {bem ? "Salvar alterações" : "Cadastrar Bem"}
      </Button>
    </form>
  );
}

function PainelDoComodo({
  estado,
  comodo,
  onRemovido,
}: {
  estado: BensFicticios;
  comodo?: ComodoFicticio;
  onRemovido: () => void;
}) {
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<string | null>(null);
  const n = comodo ? estado.quantos(comodo.id) : 0;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-headline">{comodo ? comodo.nome : "Novo Cômodo"}</h2>
        <p className="text-meta text-muted-foreground">
          {comodo ? quantosBens(n) : "um lugar da Casa onde os Bens ficam"}
        </p>
      </div>
      {salvo && <Aviso texto={salvo} />}
      <form
        key={comodo?.id ?? "novo"}
        id="formulario-comodo-b"
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const nome = String(new FormData(event.currentTarget).get("nome") ?? "").trim();
          if (!nome) return setErro("Informe o nome do Cômodo.");
          const resultado = comodo
            ? estado.renomearComodo(comodo.id, nome)
            : estado.criarComodo(nome);
          if (resultado === "repetido") return setErro("A Casa já tem um Cômodo com este nome.");
          setErro(null);
          setSalvo(comodo ? "Nome salvo." : `${nome} criado.`);
          if (!comodo) event.currentTarget.reset();
        }}
      >
        <Field data-invalid={erro ? true : undefined}>
          <FieldLabel htmlFor="comodo-b-nome">Nome</FieldLabel>
          <Input
            id="comodo-b-nome"
            name="nome"
            defaultValue={comodo?.nome}
            placeholder="Varanda, garagem…"
            aria-invalid={erro ? true : undefined}
            className="h-10"
          />
          {erro ? (
            <FieldError>{erro}</FieldError>
          ) : (
            <FieldDescription>O nome não se repete na Casa.</FieldDescription>
          )}
        </Field>
        <Button type="submit" variant={comodo ? "outline" : "default"} size="lg" className="h-10">
          {comodo ? "Renomear" : "Criar Cômodo"}
        </Button>
      </form>
      {comodo && (
        <div className="flex flex-col gap-2 border-t pt-5">
          <Button
            variant="ghost"
            className="self-start text-destructive"
            onClick={() => {
              estado.removerComodo(comodo.id);
              onRemovido();
            }}
          >
            Remover o Cômodo
          </Button>
          <p className="text-meta text-muted-foreground">
            {n === 0
              ? "Nenhum Bem está nele."
              : `${n === 1 ? "O Bem dele fica" : `Os ${n} Bens dele ficam`} sem Cômodo, e continuam na Casa.`}
          </p>
        </div>
      )}
    </div>
  );
}

export function BensB({ tela }: { tela: TelaDosBens }) {
  const estado = useBensFicticios(tela);
  const [vista, setVista] = useState<Vista>(vistaInicial(tela));
  const [filtro, setFiltro] = useState("todos");
  const ir = (proxima: Vista) => {
    estado.setAviso(null);
    setVista(proxima);
  };

  const naSecaoDeComodos =
    vista.tipo === "comodos" || vista.tipo === "comodo" || vista.tipo === "novo-comodo";
  const bens = estado.doFiltro(filtro);
  const aberto =
    vista.tipo === "bem" || vista.tipo === "editar"
      ? estado.bens.find((b) => b.id === vista.id)
      : undefined;
  const comodoAberto =
    vista.tipo === "comodo" ? estado.comodos.find((c) => c.id === vista.id) : undefined;
  const emCadastro = vista.tipo === "novo" || vista.tipo === "editar";
  const temPainel = !(vista.tipo === "lista" || vista.tipo === "comodos");
  const soma = bens.reduce((total, bem) => total + (bem.valor ?? 0), 0);

  const voltar = (para: Vista, rotulo = "Voltar") => (
    <button type="button" aria-label={rotulo} className={botaoDoCabecalho} onClick={() => ir(para)}>
      <ArrowLeftIcon />
    </button>
  );
  const cancelar = (para: Vista) => (
    <button
      type="button"
      aria-label="Cancelar"
      className={botaoDoCabecalho}
      onClick={() => ir(para)}
    >
      <XIcon />
    </button>
  );
  const cabecalhoCelular =
    vista.tipo === "bem" ? (
      <CabecalhoProprio voltar={voltar({ tipo: "lista" })} titulo="Bem" />
    ) : vista.tipo === "novo" ? (
      <CabecalhoProprio voltar={cancelar({ tipo: "lista" })} titulo="Novo Bem" />
    ) : vista.tipo === "editar" ? (
      <CabecalhoProprio voltar={cancelar({ tipo: "bem", id: vista.id })} titulo="Editar Bem" />
    ) : vista.tipo === "comodos" ? (
      <CabecalhoProprio voltar={voltar({ tipo: "lista" })} titulo="Cômodos" />
    ) : vista.tipo === "comodo" || vista.tipo === "novo-comodo" ? (
      <CabecalhoProprio
        voltar={voltar({ tipo: "comodos" })}
        titulo={vista.tipo === "comodo" ? "Cômodo" : "Novo Cômodo"}
      />
    ) : undefined;

  const alternancia = [
    { valor: "todos", nome: "Todos", n: estado.bens.length },
    ...estado.comodos.map((c) => ({ valor: c.id, nome: c.nome, n: estado.quantos(c.id) })),
    { valor: "nenhum", nome: "Sem Cômodo", n: estado.quantos(null) },
  ];

  const listaDeBens = (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Bens</h1>
          <p className="text-meta text-muted-foreground">
            {estado.bens.length === 1 ? "1 na Casa" : `${estado.bens.length} na Casa`}
          </p>
        </div>
        <Button size="lg" className="h-10 max-lg:hidden" onClick={() => ir({ tipo: "novo" })}>
          Novo Bem
        </Button>
        <Button
          variant="outline"
          className="h-11 lg:hidden"
          onClick={() => ir({ tipo: "comodos" })}
        >
          <DoorOpenIcon data-icon="inline-start" />
          Cômodos
        </Button>
      </div>
      {vista.tipo === "lista" && <Aviso texto={estado.aviso} />}
      {estado.bens.length > 0 && (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <div className="flex w-max">
              {alternancia.map((opcao, i) => (
                <button
                  type="button"
                  key={opcao.valor}
                  onClick={() => setFiltro(opcao.valor)}
                  aria-pressed={filtro === opcao.valor}
                  className={cn(
                    "flex h-9 items-center gap-1.5 border bg-background px-3 text-[0.9rem] font-[560] hover:bg-muted aria-pressed:bg-accent aria-pressed:text-accent-foreground",
                    i === 0 ? "rounded-l-lg" : "-ml-px",
                    i === alternancia.length - 1 && "rounded-r-lg",
                  )}
                >
                  {opcao.nome}
                  <span className="text-[0.8rem] text-muted-foreground">{opcao.n}</span>
                </button>
              ))}
            </div>
          </div>
          <NativeSelect
            aria-label="Cômodo"
            value={filtro}
            onChange={(event) => setFiltro(event.target.value)}
            className="w-full lg:hidden"
          >
            {alternancia.map((opcao) => (
              <NativeSelectOption key={opcao.valor} value={opcao.valor}>
                {opcao.valor === "todos" ? "Todos os Cômodos" : opcao.nome} ({opcao.n})
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </>
      )}
      {estado.bens.length === 0 ? (
        <p className="max-w-prose text-meta text-muted-foreground">
          Nenhum Bem cadastrado. Comece pelos que mais dão trabalho quando quebram: geladeira,
          máquina de lavar, ar-condicionado.
        </p>
      ) : bens.length === 0 ? (
        <p className="text-meta text-muted-foreground">Nenhum Bem neste Cômodo.</p>
      ) : (
        <table className="w-full overflow-hidden bg-card text-[0.95rem] max-lg:-mx-4 max-lg:w-[calc(100%+2rem)] max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
          <thead className="max-lg:hidden">
            <tr className="border-b text-left text-label text-muted-foreground">
              <th className="px-4 py-2.5 font-[560]">Bem</th>
              <th className="px-4 py-2.5 font-[560]">Número de série</th>
              <th className="px-4 py-2.5 text-right font-[560]">Valor</th>
            </tr>
          </thead>
          <tbody>
            {grupos(estado, bens).map((grupo) => (
              <Fragment key={grupo.comodo?.id ?? "nenhum"}>
                {filtro === "todos" && (
                  <tr className="border-b bg-muted/60">
                    <th colSpan={3} className="px-4 py-2 text-left text-[0.9rem] font-[650]">
                      {grupo.comodo?.nome ?? "Sem Cômodo"}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {grupo.bens.length}
                      </span>
                    </th>
                  </tr>
                )}
                {grupo.bens.map((bem) => (
                  <tr
                    key={bem.id}
                    onClick={() => ir({ tipo: "bem", id: bem.id })}
                    aria-selected={aberto?.id === bem.id}
                    className="cursor-pointer border-b last:border-0 hover:bg-muted aria-selected:bg-accent aria-selected:text-accent-foreground"
                  >
                    <td className="px-4 py-3 max-lg:py-3.5">
                      <span className="block font-[620]">{bem.nome}</span>
                      {marcaEModelo(bem) && (
                        <span className="block text-meta text-muted-foreground">
                          {marcaEModelo(bem)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tracking-[0.02em] text-muted-foreground max-lg:hidden">
                      {bem.numeroDeSerie ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {bem.valor === null ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        reais(bem.valor)
                      )}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-double border-foreground/25">
              <td className="px-4 py-3 text-muted-foreground lg:hidden">Soma dos valores</td>
              <td colSpan={2} className="px-4 py-3 text-muted-foreground max-lg:hidden">
                Soma dos valores informados
              </td>
              <td className="px-4 py-3 text-right font-[700] whitespace-nowrap">{reais(soma)}</td>
            </tr>
          </tfoot>
        </table>
      )}
    </div>
  );

  const listaDeComodos = (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Cômodos</h1>
          <p className="text-meta text-muted-foreground">onde os Bens da Casa ficam</p>
        </div>
        <Button size="lg" className="h-10 max-lg:h-11" onClick={() => ir({ tipo: "novo-comodo" })}>
          Novo Cômodo
        </Button>
      </div>
      {vista.tipo === "comodos" && <Aviso texto={estado.aviso} />}
      {estado.comodos.length === 0 ? (
        <p className="max-w-prose text-meta text-muted-foreground">
          Nenhum Cômodo ainda. Crie os lugares da Casa (Cozinha, Sala, Lavanderia) para dizer onde
          cada Bem fica.
        </p>
      ) : (
        <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
          {estado.comodos.map((comodo) => (
            <li key={comodo.id} className="border-b last:border-0">
              <button
                type="button"
                onClick={() => ir({ tipo: "comodo", id: comodo.id })}
                aria-current={comodoAberto?.id === comodo.id ? "page" : undefined}
                className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground max-lg:py-3.5"
              >
                <span className="font-[620]">{comodo.nome}</span>
                <span className="text-meta text-muted-foreground">
                  {quantosBens(estado.quantos(comodo.id))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <CascaDaCasa
      itens={[
        {
          nome: "Bens",
          icone: ArmchairIcon,
          ativo: !naSecaoDeComodos,
          onClick: () => ir({ tipo: "lista" }),
        },
        {
          nome: "Cômodos",
          icone: DoorOpenIcon,
          ativo: naSecaoDeComodos,
          onClick: () => ir({ tipo: "comodos" }),
        },
      ]}
      cabecalhoCelular={cabecalhoCelular}
      barraInferior={!emCadastro && vista.tipo !== "comodo" && vista.tipo !== "novo-comodo"}
      onBens={() => ir({ tipo: "lista" })}
      onRegistrar={() => ir({ tipo: "novo" })}
      rodapeCelular={
        emCadastro ? (
          <Button type="submit" form="formulario-b" size="lg" className="h-11 w-full">
            {vista.tipo === "novo" ? "Cadastrar Bem" : "Salvar alterações"}
          </Button>
        ) : undefined
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className={cn("px-4 py-6 lg:px-8 lg:py-8", temPainel && "max-lg:hidden")}>
          {naSecaoDeComodos ? listaDeComodos : listaDeBens}
        </div>
        <aside
          className={cn(
            "border-l bg-card px-6 py-8 max-lg:bg-transparent lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto",
            temPainel ? "max-lg:border-0 max-lg:px-4 max-lg:py-6" : "max-lg:hidden",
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
                setVista({ tipo: "lista" });
              }}
            />
          ) : emCadastro ? (
            <FormularioDoBem
              key={vista.tipo}
              estado={estado}
              bem={aberto}
              onSalvo={(id) => setVista({ tipo: "bem", id })}
              onFechar={() => ir(aberto ? { tipo: "bem", id: aberto.id } : { tipo: "lista" })}
            />
          ) : vista.tipo === "comodo" && comodoAberto ? (
            <PainelDoComodo
              key={comodoAberto.id}
              estado={estado}
              comodo={comodoAberto}
              onRemovido={() => setVista({ tipo: "comodos" })}
            />
          ) : vista.tipo === "novo-comodo" ? (
            <PainelDoComodo estado={estado} onRemovido={() => setVista({ tipo: "comodos" })} />
          ) : (
            <p className="text-meta text-muted-foreground">
              {naSecaoDeComodos
                ? "Escolha um Cômodo para renomear ou remover. Os Bens de um Cômodo removido ficam sem Cômodo."
                : estado.bens.length === 0
                  ? "Cadastre o primeiro Bem pelo botão Novo Bem."
                  : "Escolha um Bem na tabela para ver a identificação dele e quem cadastrou."}
            </p>
          )}
        </aside>
      </div>
    </CascaDaCasa>
  );
}

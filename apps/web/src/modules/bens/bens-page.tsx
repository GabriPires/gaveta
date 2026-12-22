import { type Bem, type Casa, type Comodo, semComodo } from "@gaveta/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { ArrowLeftIcon, ChevronRightIcon, PencilIcon, XIcon } from "lucide-react";
import { AvisoDaVista, useAvisoDaVista, useAvisoDeChegada } from "@/components/aviso-da-vista";
import { botaoDoCabecalho, CabecalhoDoCelular } from "@/components/celular";
import { LinkBotao } from "@/components/link-botao";
import { type BuscaDosBens, quantosBens, todosOsBens } from "@/modules/bens/busca-dos-bens";
import { marcaEModelo } from "@/modules/bens/campos-do-bem";
import { CabecaDaGaveta } from "@/modules/bens/components/cabeca-da-gaveta";
import { FormularioDoBem } from "@/modules/bens/components/formulario-do-bem";
import { NovoComodo } from "@/modules/bens/components/novo-comodo";
import { AcoesDoBem, PainelDoBem } from "@/modules/bens/components/painel-do-bem";

interface Gaveta {
  /** `todos`, `nenhum` ou o id de um Cômodo. */
  id: string;
  nome: string;
  bens: Bem[];
  /** O Cômodo da gaveta, quando ela é de um. */
  comodo?: Comodo;
}

/** Cada vista tem a sua chave, para o aviso de uma não aparecer na outra. */
function chaveDe(busca: BuscaDosBens): string {
  if (busca.novo) return "novo";
  if (busca.bem) return `${busca.editar ? "editar" : "bem"}:${busca.bem}`;
  return `gaveta:${busca.comodo ?? ""}`;
}

/** "Fogão 5 bocas, Geladeira duplex e mais 1": o que tem na gaveta, sem abrir. */
function primeiros(bens: Bem[]) {
  const nomes = bens.slice(0, 2).map((bem) => bem.nome);
  const resto = bens.length - nomes.length;
  return resto > 0 ? `${nomes.join(", ")} e mais ${resto}` : nomes.join(" e ");
}

/**
 * Os Bens da Casa, guardados por Cômodo (a variante C do ticket #10, "Gavetas
 * por Cômodo"). No desktop, três colunas: os Cômodos, os Bens do Cômodo aberto
 * e o painel de 23rem com o Bem ou o formulário. No celular, primeiro os
 * Cômodos, com os Bens de cada um como meta; depois os Bens do Cômodo, e o Bem
 * e o formulário como telas próprias.
 */
export function BensPage({
  casa,
  bens,
  comodos,
  busca,
}: {
  casa: Casa;
  bens: Bem[];
  comodos: Comodo[];
  busca: BuscaDosBens;
}) {
  const navigate = useNavigate();
  const bensSemComodo = bens.filter((bem) => bem.comodo === null);
  const gavetas: Gaveta[] = [
    { id: todosOsBens, nome: "Todos os Bens", bens },
    ...comodos.map((comodo) => ({
      id: comodo.id,
      nome: comodo.nome,
      comodo,
      bens: bens.filter((bem) => bem.comodo?.id === comodo.id),
    })),
    ...(bensSemComodo.length > 0
      ? [{ id: semComodo, nome: "Sem Cômodo", bens: bensSemComodo }]
      : []),
  ];
  // Um Cômodo removido por outro caminho deixa a gaveta dele sem lugar: abre a de todos.
  const gaveta = gavetas.find((g) => g.id === busca.comodo) ?? (gavetas[0] as Gaveta);
  const aberto = busca.novo ? undefined : bens.find((bem) => bem.id === busca.bem);
  const editando = aberto !== undefined && busca.editar === true;
  const emCadastro = busca.novo === true || editando;
  const vista = emCadastro ? "formulario" : aberto ? "bem" : busca.comodo ? "gaveta" : "gavetas";
  const chaveDaVista = chaveDe({ ...busca, bem: aberto?.id });

  const { aviso, avisar } = useAvisoDaVista(chaveDaVista);
  // Quem chega de outra tela, como a de uma Compra excluída, traz o aviso com a navegação.
  const avisoDeChegada = useAvisoDeChegada();
  const avisoDaVista = aviso ?? avisoDeChegada;

  const aqui = { to: "/casas/$casaId/bens", params: { casaId: casa.id } } as const;
  const daGaveta = { comodo: busca.comodo };
  /** Vai para outra vista dos Bens, com o aviso do que acabou de acontecer. */
  const irPara = (destino: BuscaDosBens, texto: string, falha?: boolean) => {
    avisar({ chave: chaveDe(destino), texto, falha });
    return navigate({ ...aqui, search: destino });
  };
  const bemForaDaCasa = () =>
    irPara(daGaveta, "Este Bem não está mais na Casa: foi excluído.", true);
  const fecharFormulario = aberto ? { ...daGaveta, bem: aberto.id } : daGaveta;

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[14rem_minmax(0,1fr)_23rem]">
      {/* As gavetas: no desktop, a primeira coluna; no celular, a primeira tela. */}
      <div
        className={cn(
          "flex flex-col gap-4 px-4 py-6 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-r lg:px-3 lg:py-7",
          vista !== "gavetas" && "max-lg:hidden",
        )}
      >
        <h1 className="text-display text-[1.75rem] lg:hidden">Bens</h1>
        <h2 className="px-2 text-title max-lg:hidden">Cômodos</h2>
        {vista === "gavetas" && (
          <div className="lg:hidden">
            <AvisoDaVista aviso={avisoDaVista} />
          </div>
        )}
        <nav aria-label="Cômodos">
          <ul className="flex flex-col max-lg:-mx-4 max-lg:border-y max-lg:bg-card">
            {gavetas.map((g) => (
              <li key={g.id} className="max-lg:border-b max-lg:last:border-0">
                <Link
                  {...aqui}
                  search={{ comodo: g.id }}
                  aria-current={g.id === gaveta.id ? "page" : undefined}
                  className="flex w-full items-center gap-3 px-4 py-3.5 outline-none hover:bg-muted focus-visible:bg-muted lg:h-10 lg:rounded-md lg:px-2 lg:py-0 lg:aria-[current=page]:bg-accent lg:aria-[current=page]:text-accent-foreground"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      data-slot="gaveta"
                      className={cn(
                        "truncate font-[620] lg:font-[560]",
                        g.id === todosOsBens && "lg:font-[650]",
                      )}
                    >
                      {g.nome}
                    </span>
                    <span className="truncate text-meta text-muted-foreground lg:hidden">
                      {g.id === todosOsBens
                        ? quantosBens(g.bens.length)
                        : primeiros(g.bens) || "vazio"}
                    </span>
                  </span>
                  <span
                    data-slot="quantos"
                    className="text-[0.85rem] text-muted-foreground max-lg:hidden"
                  >
                    {g.bens.length}
                  </span>
                  <ChevronRightIcon className="size-4 text-muted-foreground lg:hidden" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <NovoComodo
          casaId={casa.id}
          onCriado={(comodo) => navigate({ ...aqui, search: { comodo: comodo.id } })}
        />
        {comodos.length === 0 && (
          <p className="text-meta text-muted-foreground lg:px-2">
            Crie os lugares da Casa, como Cozinha, Sala e Lavanderia, para guardar cada Bem na sua
            gaveta.
          </p>
        )}
      </div>

      {/* Os Bens da gaveta aberta. */}
      <div
        className={cn(
          "flex flex-col gap-5 px-4 py-6 lg:px-8 lg:py-8",
          vista !== "gaveta" && "max-lg:hidden",
        )}
      >
        {vista === "gaveta" && (
          <CabecalhoDoCelular>
            <Link
              {...aqui}
              search={{}}
              aria-label="Voltar para os Cômodos"
              className={botaoDoCabecalho}
            >
              <ArrowLeftIcon />
            </Link>
            <span className="truncate font-[650]">{gaveta.nome}</span>
          </CabecalhoDoCelular>
        )}
        <CabecaDaGaveta
          key={gaveta.id}
          casaId={casa.id}
          nome={gaveta.nome}
          quantos={gaveta.bens.length}
          comodo={gaveta.comodo}
          novoBem={
            <LinkBotao
              {...aqui}
              search={{ ...daGaveta, novo: true }}
              size="lg"
              className="h-10 max-lg:hidden"
            >
              {gaveta.comodo ? `Novo Bem em ${gaveta.comodo.nome}` : "Novo Bem"}
            </LinkBotao>
          }
          onRenomeado={() => irPara(daGaveta, "Cômodo renomeado.")}
          onRemovido={() => {
            const nome = gaveta.nome;
            return gaveta.bens.length > 0
              ? irPara(
                  { comodo: semComodo },
                  `Cômodo removido: ${nome}. Os Bens dele estão em Sem Cômodo.`,
                )
              : irPara({}, `Cômodo removido: ${nome}.`);
          }}
          onForaDaCasa={() => irPara({}, "Este Cômodo não está mais na Casa: foi removido.", true)}
        />
        {vista === "gaveta" && <AvisoDaVista aviso={avisoDaVista} />}
        {gaveta.bens.length === 0 ? (
          <p className="max-w-prose text-meta text-muted-foreground">
            {bens.length === 0
              ? "Nenhum Bem cadastrado. Comece pelos que mais dão trabalho quando quebram: geladeira, máquina de lavar, ar-condicionado."
              : `Nenhum Bem em ${gaveta.nome}.`}
          </p>
        ) : (
          <ul
            aria-label="Bens"
            className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border"
          >
            {gaveta.bens.map((bem) => (
              <li key={bem.id} className="border-b last:border-0">
                <Link
                  {...aqui}
                  search={{ ...daGaveta, bem: bem.id }}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted max-lg:py-3.5"
                  activeProps={{ className: "bg-accent text-accent-foreground hover:bg-accent" }}
                >
                  <span className="flex min-w-0 flex-col">
                    <span data-slot="nome-do-bem" className="truncate font-[620]">
                      {bem.nome}
                    </span>
                    <span className="truncate text-meta text-muted-foreground">
                      {[
                        gaveta.id === todosOsBens ? (bem.comodo?.nome ?? "Sem Cômodo") : null,
                        marcaEModelo(bem),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground lg:hidden" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* O Bem, ou o formulário. */}
      <aside
        className={cn(
          "border-l bg-card px-6 py-8 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto",
          vista === "bem" || vista === "formulario"
            ? "max-lg:border-0 max-lg:bg-transparent max-lg:px-4 max-lg:py-6"
            : "max-lg:hidden",
        )}
      >
        {emCadastro ? (
          <>
            <CabecalhoDoCelular>
              <Link
                {...aqui}
                search={fecharFormulario}
                aria-label="Cancelar"
                className={botaoDoCabecalho}
              >
                <XIcon />
              </Link>
              <span className="truncate font-[650]">{editando ? "Editar Bem" : "Novo Bem"}</span>
            </CabecalhoDoCelular>
            <FormularioDoBem
              key={chaveDaVista}
              casaId={casa.id}
              comodos={comodos}
              bem={editando ? aberto : undefined}
              comodoInicial={gaveta.comodo?.id ?? null}
              cabecalho={
                <div className="flex items-start justify-between gap-3 max-lg:hidden">
                  <h2 id="titulo-do-formulario" className="text-headline">
                    {editando ? "Editar Bem" : "Novo Bem"}
                  </h2>
                  <LinkBotao
                    {...aqui}
                    search={fecharFormulario}
                    aria-label="Fechar"
                    variant="ghost"
                    size="icon"
                  >
                    <XIcon />
                  </LinkBotao>
                </div>
              }
              onSalvo={(salvo) =>
                irPara(
                  { ...daGaveta, bem: salvo.id },
                  editando ? "Alterações salvas." : "Bem cadastrado.",
                )
              }
              onForaDaCasa={bemForaDaCasa}
            />
          </>
        ) : aberto ? (
          <>
            <CabecalhoDoCelular>
              <Link
                {...aqui}
                search={daGaveta}
                aria-label={busca.comodo ? `Voltar para ${gaveta.nome}` : "Voltar para os Cômodos"}
                className={botaoDoCabecalho}
              >
                <ArrowLeftIcon />
              </Link>
              <span className="truncate font-[650]">{busca.comodo ? gaveta.nome : "Bem"}</span>
            </CabecalhoDoCelular>
            <PainelDoBem
              key={aberto.id}
              bem={aberto}
              aviso={<AvisoDaVista aviso={avisoDaVista} />}
              abrirCompra={
                aberto.compra && (
                  <LinkBotao
                    to="/casas/$casaId/compras/$compraId"
                    params={{ casaId: casa.id, compraId: aberto.compra.id }}
                    variant="link"
                    className="-my-2 px-0"
                  >
                    Abrir Compra
                  </LinkBotao>
                )
              }
            >
              <AcoesDoBem
                casaId={casa.id}
                bem={aberto}
                editar={
                  <LinkBotao
                    {...aqui}
                    search={{ ...daGaveta, bem: aberto.id, editar: true }}
                    variant="outline"
                    size="lg"
                    className="h-10 flex-1 max-lg:h-11"
                  >
                    <PencilIcon data-icon="inline-start" />
                    Editar
                  </LinkBotao>
                }
                onExcluido={() => irPara(daGaveta, `Bem excluído: ${aberto.nome}.`)}
                onForaDaCasa={bemForaDaCasa}
              />
            </PainelDoBem>
          </>
        ) : (
          <p className="text-meta text-muted-foreground">
            {bens.length === 0
              ? "Escolha um Cômodo e cadastre o primeiro Bem dele."
              : "Escolha um Bem para ver a identificação dele e quem cadastrou."}
          </p>
        )}
      </aside>
    </div>
  );
}

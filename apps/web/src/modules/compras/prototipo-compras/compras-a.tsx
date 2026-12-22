// PROTÓTIPO (ticket #11), variante A, "Folha inteira": o desenho do ticket #4. A Compra tem tela
// própria. No desktop, os dados em cima e os Bens numa tabela que se preenche linha a linha, com a
// soma no pé, como num livro-caixa; Nova Compra fica na lateral. No celular, os dados da Compra e a
// lista dos Bens, e cada Bem se preenche numa tela só dele. O detalhe também é uma folha inteira.
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { dataDoCarimbo } from "@/lib/datas";
import { reais } from "@/lib/dinheiro";
import {
  botaoDoCabecalho,
  CabecalhoProprio,
  CascaDaCasa,
} from "@/modules/compras/prototipo-compras/casca";
import {
  autoria,
  type BemDoRascunho,
  type TelaDaCompra,
} from "@/modules/compras/prototipo-compras/dados";
import {
  AlternanciaDaForma,
  Aviso,
  Campo,
  CampoDasParcelas,
  type CompraFicticia,
  ConfirmarExclusao,
  centavos,
  dadosDaCompra,
  dadosDoBem,
  ListaDeDetalhe,
  marcaEModelo,
  SelectDoComodo,
  somaDosBens,
  useCompraFicticia,
} from "@/modules/compras/prototipo-compras/pecas";

/** O pé do livro-caixa: a soma dos Bens e o que falta para o total. */
function Soma({ estado }: { estado: CompraFicticia }) {
  const soma = somaDosBens(estado.rascunho.bens);
  const total = centavos(estado.rascunho.total) ?? 0;
  const semValor = estado.rascunho.bens.filter((b) => b.valor === "").length;
  return (
    <div className="flex items-baseline justify-between gap-4 border-t-[3px] border-double border-foreground/25 px-4 py-3">
      <span className="text-meta text-muted-foreground">
        Soma dos Bens
        {total > soma && `, de ${reais(total)}`}
        {semValor > 0 && ` · ${semValor === 1 ? "1 sem valor" : `${semValor} sem valor`}`}
      </span>
      <span className="font-[700]">{reais(soma)}</span>
    </div>
  );
}

function BemNoCelular({
  bem,
  estado,
  onPronto,
}: {
  bem: BemDoRascunho;
  estado: CompraFicticia;
  onPronto: () => void;
}) {
  const mudar = (dados: Partial<BemDoRascunho>) => estado.mudarBem(bem.id, dados);
  return (
    <div className="flex flex-col gap-5 px-4 py-6 lg:hidden">
      <Campo
        rotulo="Nome"
        value={bem.nome}
        placeholder="Geladeira, sofá, notebook…"
        onChange={(e) => mudar({ nome: e.target.value })}
      />
      <Campo
        rotulo="Valor (R$)"
        inputMode="decimal"
        placeholder="opcional"
        value={bem.valor}
        onChange={(e) => mudar({ valor: e.target.value })}
      />
      <Field>
        <FieldLabel htmlFor="a-comodo">Cômodo</FieldLabel>
        <SelectDoComodo id="a-comodo" valor={bem.comodo} onChange={(comodo) => mudar({ comodo })} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Campo
          rotulo="Marca"
          value={bem.marca}
          onChange={(e) => mudar({ marca: e.target.value })}
        />
        <Campo
          rotulo="Modelo"
          value={bem.modelo}
          onChange={(e) => mudar({ modelo: e.target.value })}
        />
      </div>
      <Campo
        rotulo="Número de série"
        value={bem.serie}
        onChange={(e) => mudar({ serie: e.target.value })}
      />
      {estado.rascunho.bens.length > 1 && (
        <Button
          variant="ghost"
          className="self-start text-destructive"
          onClick={() => {
            estado.tirar(bem.id);
            onPronto();
          }}
        >
          Tirar da Compra
        </Button>
      )}
    </div>
  );
}

function Formulario({
  estado,
  abrirBem,
}: {
  estado: CompraFicticia;
  abrirBem: (id: string) => void;
}) {
  const { rascunho } = estado;
  const titulo = estado.vista === "nova" ? "Nova Compra" : "Editar Compra";
  return (
    <div className="flex flex-col gap-7 px-4 py-6 lg:gap-8 lg:px-10 lg:py-8">
      <header className="flex items-start justify-between gap-6 max-lg:hidden">
        <div>
          <h1 className="text-display">{titulo}</h1>
          <p className="text-meta text-muted-foreground">
            Os Bens entram junto com a Compra que os trouxe.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" className="h-10 px-4" onClick={() => estado.ir("compra")}>
            Cancelar
          </Button>
          <Button className="h-10 px-4" onClick={estado.salvar}>
            Salvar Compra
          </Button>
        </div>
      </header>
      <section className="flex max-w-5xl flex-col gap-5">
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-4">
          <Campo
            rotulo="Loja"
            className="max-lg:col-span-2"
            value={rascunho.loja}
            onChange={(e) => estado.mudar({ loja: e.target.value })}
          />
          <Campo
            rotulo="Data"
            type="date"
            value={rascunho.data}
            onChange={(e) => estado.mudar({ data: e.target.value })}
          />
          <Campo
            rotulo="Valor total (R$)"
            inputMode="decimal"
            placeholder="0,00"
            value={rascunho.total}
            onChange={(e) => estado.mudar({ total: e.target.value })}
          />
        </div>
        <div className="grid gap-5 lg:grid-cols-[3fr_1fr] lg:gap-4">
          <AlternanciaDaForma
            valor={rascunho.forma}
            onChange={(forma) => estado.mudar({ forma })}
          />
          <CampoDasParcelas compra={rascunho} onChange={(parcelas) => estado.mudar({ parcelas })} />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-title">Bens desta Compra</h2>
        {/* Celular: a lista, e cada Bem numa tela só dele. */}
        <div className="-mx-4 border-y bg-card lg:hidden">
          <ul>
            {rascunho.bens.map((bem, i) => (
              <li key={bem.id} className="border-b last:border-0">
                <button
                  type="button"
                  onClick={() => abrirBem(bem.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-[620]">{bem.nome || `Bem ${i + 1}`}</span>
                    <span className="truncate text-meta text-muted-foreground">
                      {bem.nome
                        ? [bem.comodo || "Sem Cômodo", marcaEModelo(bem)]
                            .filter(Boolean)
                            .join(" · ")
                        : "toque para preencher"}
                    </span>
                  </span>
                  <span className="text-[0.95rem]">{bem.valor && `R$ ${bem.valor}`}</span>
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
          <Soma estado={estado} />
        </div>
        {/* Desktop: a tabela que se preenche. */}
        <div className="overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-border max-lg:hidden">
          <table className="w-full table-fixed text-left">
            <thead className="border-b text-label text-muted-foreground">
              <tr>
                <th className="w-[26%] py-2.5 pr-2 pl-4">Bem</th>
                <th className="px-2">Marca</th>
                <th className="px-2">Modelo</th>
                <th className="px-2">Número de série</th>
                <th className="px-2">Cômodo</th>
                <th className="px-2 text-right">Valor (R$)</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {rascunho.bens.map((bem, i) => {
                const celula = (
                  campo: keyof BemDoRascunho,
                  rotulo: string,
                  props?: React.ComponentProps<"input">,
                ) => (
                  <Input
                    aria-label={`${rotulo} do Bem ${i + 1}`}
                    value={bem[campo]}
                    onChange={(e) => estado.mudarBem(bem.id, { [campo]: e.target.value })}
                    className="h-10"
                    {...props}
                  />
                );
                return (
                  <tr key={bem.id} className="border-b last:border-0">
                    <td className="py-2 pr-2 pl-4">
                      {celula("nome", "Nome", { placeholder: "Geladeira, sofá…" })}
                    </td>
                    <td className="px-2">{celula("marca", "Marca")}</td>
                    <td className="px-2">{celula("modelo", "Modelo")}</td>
                    <td className="px-2">{celula("serie", "Série")}</td>
                    <td className="px-2">
                      <SelectDoComodo
                        id={`a-${bem.id}`}
                        rotulo={`Cômodo do Bem ${i + 1}`}
                        valor={bem.comodo}
                        onChange={(comodo) => estado.mudarBem(bem.id, { comodo })}
                      />
                    </td>
                    <td className="px-2">
                      {celula("valor", "Valor", {
                        className: "h-10 text-right",
                        placeholder: "opcional",
                        inputMode: "decimal",
                      })}
                    </td>
                    <td className="pr-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Tirar o Bem ${i + 1}`}
                        disabled={rascunho.bens.length === 1}
                        onClick={() => estado.tirar(bem.id)}
                      >
                        <Trash2Icon />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Soma estado={estado} />
        </div>
        <Button
          variant="outline"
          className="h-10 self-start max-lg:w-full"
          onClick={() => {
            const id = estado.acrescentar();
            if (window.innerWidth < 1024) abrirBem(id);
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Outro Bem
        </Button>
      </section>
    </div>
  );
}

function CompraAberta({ estado, confirmar }: { estado: CompraFicticia; confirmar: boolean }) {
  const { compra } = estado;
  const [confirmando, setConfirmando] = useState(confirmar);
  return (
    <div className="flex flex-col gap-7 px-4 py-6 lg:px-10 lg:py-8">
      <Aviso texto={estado.aviso} />
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-display max-lg:text-[1.75rem]">{compra.loja}</h1>
          <p className="text-meta text-muted-foreground">
            Compra de {dataDoCarimbo(compra.data)}. {autoria[0]}
          </p>
        </div>
        <div className="flex gap-2 max-lg:hidden">
          <Button variant="outline" className="h-10 px-4" onClick={estado.editar}>
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>
          <Button
            variant="ghost"
            className="h-10 text-destructive"
            onClick={() => setConfirmando(true)}
          >
            Excluir
          </Button>
        </div>
      </header>
      {confirmando && (
        <div className="max-w-xl">
          <ConfirmarExclusao
            compra={compra}
            onExcluir={() => setConfirmando(false)}
            onCancelar={() => setConfirmando(false)}
          />
        </div>
      )}
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <section className="flex flex-col gap-3">
          <h2 className="text-title">Bens desta Compra</h2>
          <div className="bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
            <ul>
              {compra.bens.map((bem) => (
                <li key={bem.id} className="border-b last:border-0">
                  <button
                    type="button"
                    onClick={() => estado.abrirBem(bem.id)}
                    className="flex w-full items-center gap-4 px-4 py-3.5 text-left hover:bg-muted"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-[620]">{bem.nome}</span>
                      <span className="truncate text-meta text-muted-foreground">
                        {[bem.comodo, marcaEModelo(bem)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span>{bem.valor ? `R$ ${bem.valor}` : "—"}</span>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between border-t-[3px] border-double border-foreground/25 px-4 py-3">
              <span className="text-meta text-muted-foreground">Valor total</span>
              <span className="font-[700]">R$ {compra.total}</span>
            </div>
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-title">Pagamento</h2>
          <ListaDeDetalhe linhas={dadosDaCompra(compra)} />
        </section>
      </div>
      <div className="flex gap-2 lg:hidden">
        <Button variant="outline" className="h-11 flex-1" onClick={estado.editar}>
          <PencilIcon data-icon="inline-start" />
          Editar
        </Button>
        <Button
          variant="ghost"
          className="h-11 text-destructive"
          onClick={() => setConfirmando(true)}
        >
          Excluir
        </Button>
      </div>
    </div>
  );
}

function BemComACompra({ estado }: { estado: CompraFicticia }) {
  return (
    <div className="flex max-w-md flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8">
      <div>
        <h1 className="text-headline">{estado.bem.nome}</h1>
        <p className="text-meta text-muted-foreground">
          Cadastrado por Ana Teste em 18 DEZ 2026, 19:20.
        </p>
      </div>
      <ListaDeDetalhe linhas={dadosDoBem(estado.bem)} />
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-title">Compra</h2>
          <Button variant="link" className="h-auto px-0" onClick={() => estado.ir("compra")}>
            Abrir Compra
          </Button>
        </div>
        <ListaDeDetalhe
          linhas={[
            ["Loja", estado.compra.loja],
            ["Data", dataDoCarimbo(estado.compra.data)],
          ]}
        />
      </section>
    </div>
  );
}

export function ComprasA({ tela }: { tela: TelaDaCompra }) {
  const estado = useCompraFicticia(tela);
  const [bemNoCelular, setBemNoCelular] = useState<string | null>(null);
  const emCadastro = estado.vista === "nova" || estado.vista === "editar";
  const bem = emCadastro ? estado.rascunho.bens.find((b) => b.id === bemNoCelular) : undefined;
  const titulo =
    estado.vista === "nova"
      ? "Nova Compra"
      : estado.vista === "editar"
        ? "Editar Compra"
        : estado.vista === "bem"
          ? "Bem"
          : "Compra";
  return (
    <CascaDaCasa
      itens={[{ nome: "Bens", icone: ArmchairIcon, ativo: true, onClick: () => estado.ir("bem") }]}
      acaoDaLateral={
        <Button className="h-10" onClick={estado.novaCompra}>
          Nova Compra
        </Button>
      }
      cabecalhoCelular={
        <CabecalhoProprio
          voltar={
            <button
              type="button"
              aria-label="Voltar"
              className={botaoDoCabecalho}
              onClick={() =>
                bem ? setBemNoCelular(null) : estado.ir(estado.vista === "bem" ? "compra" : "bem")
              }
            >
              {emCadastro && !bem ? <XIcon /> : <ArrowLeftIcon />}
            </button>
          }
          titulo={bem ? bem.nome || "Bem desta Compra" : titulo}
        />
      }
      barraInferior={!emCadastro}
      onRegistrar={estado.novaCompra}
      rodapeCelular={
        emCadastro && (
          <Button
            className="h-11 w-full"
            onClick={() => (bem ? setBemNoCelular(null) : estado.salvar())}
          >
            {bem ? "Pronto" : "Salvar Compra"}
          </Button>
        )
      }
    >
      {bem && <BemNoCelular bem={bem} estado={estado} onPronto={() => setBemNoCelular(null)} />}
      {emCadastro && (
        <div className={bem ? "max-lg:hidden" : undefined}>
          <Formulario estado={estado} abrirBem={setBemNoCelular} />
        </div>
      )}
      {estado.vista === "compra" && <CompraAberta estado={estado} confirmar={tela === "excluir"} />}
      {estado.vista === "bem" && <BemComACompra estado={estado} />}
    </CascaDaCasa>
  );
}

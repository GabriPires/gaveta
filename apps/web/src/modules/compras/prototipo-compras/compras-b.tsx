// PROTÓTIPO (ticket #11), variante B, "Bem primeiro": nada de tela nova. A Compra mora
// no painel de 23rem dos Bens. Há um formulário só, o Novo Bem, que começa pelo Bem; quem diz que
// ele veio de uma Compra abre os dados dela ali embaixo e acrescenta os outros Bens da mesma nota,
// um aberto por vez. A Compra aberta troca o Bem no mesmo painel.
import { cn } from "cn";
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { dataDoCarimbo } from "@/lib/datas";
import {
  botaoDoCabecalho,
  CabecalhoProprio,
  CascaDaCasa,
} from "@/modules/compras/prototipo-compras/casca";
import {
  autoria,
  type BemDoRascunho,
  comodos,
  type TelaDaCompra,
} from "@/modules/compras/prototipo-compras/dados";
import {
  AlternanciaDaForma,
  Aviso,
  Campo,
  CampoDasParcelas,
  type CompraFicticia,
  ConfirmarExclusao,
  dadosDaCompra,
  dadosDoBem,
  ListaDeDetalhe,
  marcaEModelo,
  SelectDoComodo,
  useCompraFicticia,
} from "@/modules/compras/prototipo-compras/pecas";

function CamposDoBem({ bem, estado }: { bem: BemDoRascunho; estado: CompraFicticia }) {
  const mudar = (dados: Partial<BemDoRascunho>) => estado.mudarBem(bem.id, dados);
  return (
    <div className="flex flex-col gap-4">
      <Campo
        rotulo="Nome"
        placeholder="Geladeira, sofá, notebook…"
        value={bem.nome}
        onChange={(e) => mudar({ nome: e.target.value })}
      />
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
      <div className="grid grid-cols-2 gap-3">
        <Campo
          rotulo="Valor (R$)"
          inputMode="decimal"
          placeholder="opcional"
          value={bem.valor}
          onChange={(e) => mudar({ valor: e.target.value })}
        />
        <Field>
          <FieldLabel htmlFor="b-comodo">Cômodo</FieldLabel>
          <SelectDoComodo
            id="b-comodo"
            valor={bem.comodo}
            onChange={(comodo) => mudar({ comodo })}
          />
        </Field>
      </div>
    </div>
  );
}

function Formulario({
  estado,
  comCompraNoInicio,
}: {
  estado: CompraFicticia;
  comCompraNoInicio: boolean;
}) {
  const { rascunho } = estado;
  const [comCompra, setComCompra] = useState(comCompraNoInicio);
  const [aberto, setAberto] = useState(rascunho.bens[0]?.id);
  const varios = rascunho.bens.length > 1;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between max-lg:hidden">
        <h2 className="text-headline">
          {estado.vista === "editar" ? "Editar Compra" : "Novo Bem"}
        </h2>
        <Button variant="ghost" size="icon" aria-label="Fechar" onClick={() => estado.ir("compra")}>
          <XIcon />
        </Button>
      </div>
      <div className="flex flex-col gap-3">
        {rascunho.bens.map((bem, i) =>
          varios ? (
            <section key={bem.id} className="rounded-[0.2rem] ring-1 ring-border">
              <button
                type="button"
                aria-expanded={aberto === bem.id}
                onClick={() => setAberto(aberto === bem.id ? undefined : bem.id)}
                className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left"
              >
                <span className="min-w-0 flex-1 truncate font-[620]">
                  {bem.nome || `Bem ${i + 1}`}
                </span>
                <span className="text-meta text-muted-foreground">
                  {bem.valor && `R$ ${bem.valor}`}
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    aberto === bem.id && "rotate-180",
                  )}
                />
              </button>
              {aberto === bem.id && (
                <div className="flex flex-col gap-3 border-t px-3 py-4">
                  <CamposDoBem bem={bem} estado={estado} />
                  <Button
                    variant="ghost"
                    className="self-start text-destructive"
                    onClick={() => estado.tirar(bem.id)}
                  >
                    Tirar da Compra
                  </Button>
                </div>
              )}
            </section>
          ) : (
            <CamposDoBem key={bem.id} bem={bem} estado={estado} />
          ),
        )}
        {comCompra && (
          <Button
            variant="outline"
            className="h-10 border-dashed"
            onClick={() => setAberto(estado.acrescentar())}
          >
            <PlusIcon data-icon="inline-start" />
            Outro Bem da mesma Compra
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-5 border-t pt-5">
        {estado.vista === "nova" && (
          // biome-ignore lint/a11y/noLabelWithoutControl: protótipo
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-[620]">
            <Checkbox
              checked={comCompra}
              onCheckedChange={(marcado) => setComCompra(marcado === true)}
            />
            Veio de uma Compra
          </label>
        )}
        {comCompra && (
          <>
            <Campo
              rotulo="Loja"
              value={rascunho.loja}
              onChange={(e) => estado.mudar({ loja: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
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
            <AlternanciaDaForma
              emGrade
              valor={rascunho.forma}
              onChange={(forma) => estado.mudar({ forma })}
            />
            <CampoDasParcelas
              compra={rascunho}
              onChange={(parcelas) => estado.mudar({ parcelas })}
            />
          </>
        )}
      </div>
      <Button className="h-10 max-lg:hidden" onClick={estado.salvar}>
        {comCompra
          ? varios
            ? `Salvar Compra com ${rascunho.bens.length} Bens`
            : "Salvar Compra"
          : "Cadastrar Bem"}
      </Button>
    </div>
  );
}

function Acoes({ estado, confirmar }: { estado: CompraFicticia; confirmar: boolean }) {
  const [confirmando, setConfirmando] = useState(confirmar);
  if (confirmando) {
    return (
      <ConfirmarExclusao
        compra={estado.compra}
        onExcluir={() => setConfirmando(false)}
        onCancelar={() => setConfirmando(false)}
      />
    );
  }
  return (
    <div className="flex gap-2">
      <Button variant="outline" className="h-10 flex-1 max-lg:h-11" onClick={estado.editar}>
        <PencilIcon data-icon="inline-start" />
        Editar
      </Button>
      <Button
        variant="ghost"
        className="h-10 text-destructive max-lg:h-11"
        onClick={() => setConfirmando(true)}
      >
        Excluir
      </Button>
    </div>
  );
}

/** Os Bens da Compra, no painel dela e no do Bem ("Vieram juntos"). */
function BensNoPainel({ bens, estado }: { bens: BemDoRascunho[]; estado: CompraFicticia }) {
  return (
    <ul className="flex flex-col divide-y border-y">
      {bens.map((bem) => (
        <li key={bem.id}>
          <button
            type="button"
            onClick={() => estado.abrirBem(bem.id)}
            className="flex min-h-11 w-full items-center gap-3 py-2 text-left hover:text-primary"
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-[620]">{bem.nome}</span>
              <span className="truncate text-meta text-muted-foreground">
                {[bem.comodo, marcaEModelo(bem)].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className="text-[0.95rem]">{bem.valor ? `R$ ${bem.valor}` : "—"}</span>
            <ChevronRightIcon className="size-4 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Painel({ estado, tela }: { estado: CompraFicticia; tela: TelaDaCompra }) {
  const { vista, compra, bem } = estado;
  if (vista === "nova" || vista === "editar") {
    return (
      <Formulario
        key={vista}
        estado={estado}
        comCompraNoInicio={tela !== "nova" || vista === "editar"}
      />
    );
  }
  if (vista === "compra") {
    return (
      <div className="flex flex-col gap-6">
        <Aviso texto={estado.aviso} />
        <div className="flex flex-col gap-1.5">
          <h2 className="text-headline">Compra na {compra.loja}</h2>
          <p className="text-meta text-muted-foreground">{autoria[0]}</p>
        </div>
        <ListaDeDetalhe linhas={dadosDaCompra(compra)} />
        <section className="flex flex-col gap-3">
          <h3 className="text-title">Bens</h3>
          <BensNoPainel bens={compra.bens} estado={estado} />
        </section>
        <Acoes estado={estado} confirmar={tela === "excluir"} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-headline">{bem.nome}</h2>
        <p className="text-meta text-muted-foreground">
          Cadastrado por Ana Teste em 18 DEZ 2026, 19:20.
        </p>
      </div>
      <ListaDeDetalhe linhas={dadosDoBem(bem)} />
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => estado.ir("compra")}
          className="flex items-center gap-3 rounded-[0.2rem] px-4 py-3 text-left ring-1 ring-border hover:bg-muted"
        >
          <span className="flex flex-1 flex-col">
            <span className="font-[620]">Compra na {compra.loja}</span>
            <span className="text-meta text-muted-foreground">
              {dataDoCarimbo(compra.data)}, com{" "}
              {compra.bens
                .filter((b) => b.id !== bem.id)
                .map((b) => b.nome)
                .join(" e ")}
            </span>
          </span>
          <ChevronRightIcon className="size-4 text-muted-foreground" />
        </button>
      </section>
    </div>
  );
}

export function ComprasB({ tela }: { tela: TelaDaCompra }) {
  const estado = useCompraFicticia(tela);
  const emCadastro = estado.vista === "nova" || estado.vista === "editar";
  return (
    <CascaDaCasa
      itens={[{ nome: "Bens", icone: ArmchairIcon, ativo: true }]}
      cabecalhoCelular={
        <CabecalhoProprio
          voltar={
            <button
              type="button"
              aria-label="Voltar"
              className={botaoDoCabecalho}
              onClick={() => estado.ir(emCadastro ? "compra" : "bem")}
            >
              {emCadastro ? <XIcon /> : <ArrowLeftIcon />}
            </button>
          }
          titulo={
            emCadastro
              ? estado.vista === "nova"
                ? "Novo Bem"
                : "Editar Compra"
              : estado.vista === "compra"
                ? "Compra"
                : "Cozinha"
          }
        />
      }
      barraInferior={!emCadastro}
      onRegistrar={estado.novaCompra}
      rodapeCelular={
        emCadastro && (
          <Button className="h-11 w-full" onClick={estado.salvar}>
            Salvar
          </Button>
        )
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[14rem_minmax(0,1fr)_23rem]">
        <div className="flex flex-col gap-4 border-r px-3 py-7 max-lg:hidden">
          <h2 className="px-2 text-title">Cômodos</h2>
          <ul>
            {["Todos os Bens", ...comodos].map((nome) => (
              <li
                key={nome}
                className={cn(
                  "flex h-10 items-center rounded-md px-2 font-[560]",
                  nome === "Cozinha" && "bg-accent text-accent-foreground",
                )}
              >
                {nome}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-5 px-8 py-8 max-lg:hidden">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-display">Cozinha</h1>
              <p className="text-meta text-muted-foreground">{estado.compra.bens.length} Bens</p>
            </div>
            <Button className="h-10" onClick={estado.novaCompra}>
              Novo Bem em Cozinha
            </Button>
          </div>
          <ul className="overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-border">
            {estado.compra.bens.map((bem) => (
              <li key={bem.id} className="border-b last:border-0">
                <button
                  type="button"
                  onClick={() => estado.abrirBem(bem.id)}
                  className={cn(
                    "flex w-full flex-col px-4 py-3 text-left hover:bg-muted",
                    estado.vista === "bem" &&
                      estado.bem.id === bem.id &&
                      "bg-accent text-accent-foreground",
                  )}
                >
                  <span className="font-[620]">{bem.nome}</span>
                  <span className="text-meta text-muted-foreground">{marcaEModelo(bem)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <aside className="border-l bg-card px-6 py-8 max-lg:border-0 max-lg:bg-transparent max-lg:px-4 max-lg:py-6">
          <Painel estado={estado} tela={tela} />
        </aside>
      </div>
    </CascaDaCasa>
  );
}

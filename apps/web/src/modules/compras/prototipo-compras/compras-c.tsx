// PROTÓTIPO (ticket #11), variante C, "Livro de Compras": as Compras ganham uma seção própria, um
// livro em ordem de data. A Compra se lê e se preenche como um cupom: a loja no alto, uma linha por
// Bem com o nome e o valor (Enter abre a próxima) e o total no pé. O resto de cada Bem fica
// recolhido na linha dele, para depois.
import { cn } from "cn";
import {
  ArmchairIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
  PencilIcon,
  PlusIcon,
  ShoppingBagIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { Dia } from "@/components/dia";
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
  outrasCompras,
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
  dadosDoBem,
  ListaDeDetalhe,
  marcaEModelo,
  pagamento,
  SelectDoComodo,
  useCompraFicticia,
} from "@/modules/compras/prototipo-compras/pecas";

function LinhaDoCupom({
  bem,
  i,
  estado,
  onEnter,
}: {
  bem: BemDoRascunho;
  i: number;
  estado: CompraFicticia;
  onEnter: () => void;
}) {
  const [aberta, setAberta] = useState(false);
  const mudar = (dados: Partial<BemDoRascunho>) => estado.mudarBem(bem.id, dados);
  const enter = (e: React.KeyboardEvent) => e.key === "Enter" && onEnter();
  const resumo = [bem.comodo, marcaEModelo(bem), bem.serie].filter(Boolean).join(" · ");
  return (
    <li className="flex flex-col gap-2 border-b border-dashed py-3">
      <div className="flex items-center gap-2">
        <Input
          autoFocus={i > 0 && bem.nome === ""}
          aria-label={`Nome do Bem ${i + 1}`}
          placeholder="Bem"
          value={bem.nome}
          onKeyDown={enter}
          onChange={(e) => mudar({ nome: e.target.value })}
          className="h-10 flex-1 font-[620]"
        />
        <Input
          aria-label={`Valor do Bem ${i + 1}`}
          placeholder="valor"
          inputMode="decimal"
          value={bem.valor}
          onKeyDown={enter}
          onChange={(e) => mudar({ valor: e.target.value })}
          className="h-10 w-28 text-right"
        />
      </div>
      <button
        type="button"
        aria-expanded={aberta}
        onClick={() => setAberta(!aberta)}
        className="flex items-center gap-1 self-start text-meta text-muted-foreground hover:text-foreground pointer-coarse:min-h-touch-target"
      >
        <ChevronDownIcon className={cn("size-4 transition-transform", aberta && "rotate-180")} />
        {resumo || "Cômodo, marca, modelo e série"}
      </button>
      {aberta && (
        <div className="grid grid-cols-2 gap-3 pb-1">
          <Field>
            <FieldLabel htmlFor={`c-${bem.id}`}>Cômodo</FieldLabel>
            <SelectDoComodo
              id={`c-${bem.id}`}
              valor={bem.comodo}
              onChange={(comodo) => mudar({ comodo })}
            />
          </Field>
          <Campo
            rotulo="Número de série"
            value={bem.serie}
            onChange={(e) => mudar({ serie: e.target.value })}
          />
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
          {estado.rascunho.bens.length > 1 && (
            <Button
              variant="ghost"
              className="col-span-2 justify-self-start text-destructive"
              onClick={() => estado.tirar(bem.id)}
            >
              Tirar da Compra
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

function CupomEditavel({ estado }: { estado: CompraFicticia }) {
  const { rascunho } = estado;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between max-lg:hidden">
        <h2 className="text-headline">
          {estado.vista === "nova" ? "Nova Compra" : "Editar Compra"}
        </h2>
        <Button variant="ghost" size="icon" aria-label="Fechar" onClick={() => estado.ir("compra")}>
          <XIcon />
        </Button>
      </div>
      <div className="grid grid-cols-[1fr_9.5rem] gap-3">
        <Campo
          rotulo="Loja"
          value={rascunho.loja}
          onChange={(e) => estado.mudar({ loja: e.target.value })}
        />
        <Campo
          rotulo="Data"
          type="date"
          value={rascunho.data}
          onChange={(e) => estado.mudar({ data: e.target.value })}
        />
      </div>
      <div>
        <ul className="border-t border-dashed">
          {rascunho.bens.map((bem, i) => (
            <LinhaDoCupom
              key={bem.id}
              bem={bem}
              i={i}
              estado={estado}
              onEnter={estado.acrescentar}
            />
          ))}
        </ul>
        <Button variant="link" className="h-11 px-0" onClick={estado.acrescentar}>
          <PlusIcon data-icon="inline-start" />
          Outro Bem
        </Button>
        <div className="flex items-center justify-between gap-4 border-t-[3px] border-double border-foreground/25 pt-4">
          <label htmlFor="c-total" className="text-title">
            Valor total (R$)
          </label>
          <Input
            id="c-total"
            inputMode="decimal"
            placeholder="0,00"
            value={rascunho.total}
            onChange={(e) => estado.mudar({ total: e.target.value })}
            className="h-11 w-36 text-right text-[1.1rem] font-[700]"
          />
        </div>
      </div>
      <AlternanciaDaForma
        emGrade
        valor={rascunho.forma}
        onChange={(forma) => estado.mudar({ forma })}
      />
      <CampoDasParcelas compra={rascunho} onChange={(parcelas) => estado.mudar({ parcelas })} />
      <Button className="h-10 max-lg:hidden" onClick={estado.salvar}>
        Salvar Compra
      </Button>
    </div>
  );
}

function Cupom({ estado, confirmar }: { estado: CompraFicticia; confirmar: boolean }) {
  const { compra } = estado;
  const [confirmando, setConfirmando] = useState(confirmar);
  return (
    <div className="flex flex-col gap-5">
      <Aviso texto={estado.aviso} />
      <div className="flex flex-col gap-1">
        <h2 className="text-headline">{compra.loja}</h2>
        <p className="text-meta text-muted-foreground">
          {dataDoCarimbo(compra.data)}. {autoria[0]}
        </p>
      </div>
      <div>
        <ul className="border-t border-dashed">
          {compra.bens.map((bem) => (
            <li key={bem.id} className="border-b border-dashed">
              <button
                type="button"
                onClick={() => estado.abrirBem(bem.id)}
                className="flex w-full items-baseline justify-between gap-4 py-3 text-left hover:text-primary"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="font-[620]">{bem.nome}</span>
                  <span className="text-meta text-muted-foreground">
                    {[bem.comodo, marcaEModelo(bem)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span>{bem.valor || "—"}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between border-t-[3px] border-double border-foreground/25 pt-3">
          <span className="text-title">Total</span>
          <span className="text-[1.1rem] font-[700]">R$ {compra.total}</span>
        </div>
        <p className="text-meta text-muted-foreground">{pagamento(compra)}</p>
      </div>
      {confirmando ? (
        <ConfirmarExclusao
          compra={compra}
          onExcluir={() => setConfirmando(false)}
          onCancelar={() => setConfirmando(false)}
        />
      ) : (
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
      )}
    </div>
  );
}

function BemComACompra({ estado }: { estado: CompraFicticia }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-headline">{estado.bem.nome}</h2>
        <p className="text-meta text-muted-foreground">
          Cadastrado por Ana Teste em 18 DEZ 2026, 19:20.
        </p>
      </div>
      <ListaDeDetalhe
        linhas={[
          ...dadosDoBem(estado.bem),
          [
            "Compra",
            <Button
              key="compra"
              variant="link"
              className="h-auto px-0 text-[0.95rem]"
              onClick={() => estado.ir("compra")}
            >
              {estado.compra.loja}, {dataDoCarimbo(estado.compra.data)}
            </Button>,
          ],
        ]}
      />
    </div>
  );
}

export function ComprasC({ tela }: { tela: TelaDaCompra }) {
  const estado = useCompraFicticia(tela);
  const emCadastro = estado.vista === "nova" || estado.vista === "editar";
  const { compra } = estado;
  const linhas = [
    {
      id: "aberta",
      loja: compra.loja,
      data: compra.data,
      bens: compra.bens.map((b) => b.nome).join(", "),
      total: centavos(compra.total) ?? 0,
      pagamento: pagamento(compra),
    },
    ...outrasCompras,
  ];
  const secao = {
    nome: "Compras",
    icone: ShoppingBagIcon,
    ativo: true,
    onClick: () => estado.ir("lista"),
  };
  return (
    <CascaDaCasa
      itens={[{ nome: "Bens", icone: ArmchairIcon }, secao]}
      cabecalhoCelular={
        estado.vista === "lista" ? undefined : (
          <CabecalhoProprio
            voltar={
              <button
                type="button"
                aria-label="Voltar"
                className={botaoDoCabecalho}
                onClick={() => estado.ir("lista")}
              >
                {emCadastro ? <XIcon /> : <ArrowLeftIcon />}
              </button>
            }
            titulo={
              emCadastro
                ? estado.vista === "nova"
                  ? "Nova Compra"
                  : "Editar Compra"
                : estado.vista === "bem"
                  ? "Bem"
                  : "Compras"
            }
          />
        )
      }
      barraInferior={!emCadastro}
      secaoExtra={secao}
      onRegistrar={estado.novaCompra}
      rodapeCelular={
        emCadastro && (
          <Button className="h-11 w-full" onClick={estado.salvar}>
            Salvar Compra
          </Button>
        )
      }
    >
      <div className="lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_27rem]">
        <div
          className={cn(
            "flex flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8",
            estado.vista !== "lista" && "max-lg:hidden",
          )}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-display max-lg:text-[1.75rem]">Compras</h1>
              <p className="text-meta text-muted-foreground">
                {linhas.length} Compras, da mais nova para a mais antiga
              </p>
            </div>
            <Button className="h-10 max-lg:hidden" onClick={estado.novaCompra}>
              Nova Compra
            </Button>
          </div>
          <ul className="bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
            {linhas.map((linha) => (
              <li key={linha.id} className="border-b last:border-0">
                <button
                  type="button"
                  onClick={() => estado.ir("compra")}
                  className={cn(
                    "flex w-full items-center gap-4 px-4 py-3.5 text-left hover:bg-muted",
                    linha.id === "aberta" &&
                      estado.vista === "compra" &&
                      "bg-accent text-accent-foreground",
                  )}
                >
                  <Dia data={linha.data} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-[620]">{linha.loja}</span>
                    <span className="truncate text-meta text-muted-foreground">{linha.bens}</span>
                  </span>
                  <span className="flex flex-col items-end">
                    <span>{reais(linha.total)}</span>
                    <span className="text-meta text-muted-foreground max-lg:hidden">
                      {linha.pagamento}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <aside
          className={cn(
            "border-l bg-card px-6 py-8 max-lg:border-0 max-lg:bg-transparent max-lg:px-4 max-lg:py-6",
            estado.vista === "lista" && "max-lg:hidden",
          )}
        >
          {emCadastro ? (
            <CupomEditavel estado={estado} />
          ) : estado.vista === "bem" ? (
            <BemComACompra estado={estado} />
          ) : (
            <Cupom estado={estado} confirmar={tela === "excluir"} />
          )}
        </aside>
      </div>
    </CascaDaCasa>
  );
}

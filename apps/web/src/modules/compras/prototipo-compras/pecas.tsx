// PROTÓTIPO (ticket #11): peças pequenas que as três variantes usam do mesmo jeito. O desenho de
// cada tela fica em cada variante.
import { cn } from "cn";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { dataDoCarimbo } from "@/lib/datas";
import { centavosDoTexto, reais } from "@/lib/dinheiro";
import {
  type BemDoRascunho,
  bemEmBranco,
  comodos,
  compraDaCozinha,
  compraEmBranco,
  type Forma,
  formas,
  type Rascunho,
  type TelaDaCompra,
} from "@/modules/compras/prototipo-compras/dados";

export const centavos = (texto: string) => centavosDoTexto(texto) ?? null;
export const somaDosBens = (bens: BemDoRascunho[]) =>
  bens.reduce((soma, bem) => soma + (centavos(bem.valor) ?? 0), 0);
export const marcaEModelo = (bem: BemDoRascunho) =>
  [bem.marca, bem.modelo].filter(Boolean).join(" ");
export const nomeDaForma = (forma: Forma) => formas.find((f) => f.valor === forma)?.nome ?? "";

/** "Cartão, 10× de R$ 524,89", ou só "À vista". */
export function pagamento({ forma, parcelas, total }: Rascunho) {
  const n = Number(parcelas);
  if (forma === "a-vista" || !(n > 1)) return nomeDaForma(forma);
  return `${nomeDaForma(forma)}, ${n}× de ${reais(Math.round((centavos(total) ?? 0) / n))}`;
}

export type Vista = "nova" | "editar" | "compra" | "bem" | "lista";

/** A Compra guardada, o formulário aberto e a vista, sem API. */
export function useCompraFicticia(tela: TelaDaCompra) {
  const [vista, setVista] = useState<Vista>(
    tela === "nova" || tela === "preenchida" ? "nova" : tela === "bem" ? "bem" : "compra",
  );
  const [compra, setCompra] = useState(compraDaCozinha);
  const [rascunho, setRascunho] = useState(tela === "nova" ? compraEmBranco() : compraDaCozinha);
  const [bemAberto, setBemAberto] = useState("geladeira");
  const [aviso, setAviso] = useState<string | null>(null);
  const ir = (destino: Vista, texto: string | null = null) => {
    setVista(destino);
    setAviso(texto);
  };
  return {
    vista,
    ir,
    aviso,
    compra,
    rascunho,
    bem: compra.bens.find((b) => b.id === bemAberto) ?? (compra.bens[0] as BemDoRascunho),
    abrirBem: (id: string) => {
      setBemAberto(id);
      ir("bem");
    },
    mudar: (dados: Partial<Rascunho>) => setRascunho((r) => ({ ...r, ...dados })),
    mudarBem: (id: string, dados: Partial<BemDoRascunho>) =>
      setRascunho((r) => ({
        ...r,
        bens: r.bens.map((b) => (b.id === id ? { ...b, ...dados } : b)),
      })),
    acrescentar: () => {
      const novo = bemEmBranco();
      setRascunho((r) => ({ ...r, bens: [...r.bens, novo] }));
      return novo.id;
    },
    tirar: (id: string) => setRascunho((r) => ({ ...r, bens: r.bens.filter((b) => b.id !== id) })),
    novaCompra: () => {
      setRascunho(compraEmBranco());
      ir("nova");
    },
    editar: () => {
      setRascunho(compra);
      ir("editar");
    },
    salvar: () => {
      setCompra(rascunho);
      ir("compra", vista === "nova" ? "Compra cadastrada." : "Alterações salvas.");
    },
  };
}

export type CompraFicticia = ReturnType<typeof useCompraFicticia>;

export function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
      {texto}
    </p>
  );
}

export function Campo({
  rotulo,
  className,
  ...props
}: { rotulo: string } & React.ComponentProps<"input">) {
  const id = `c-${rotulo}`;
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{rotulo}</FieldLabel>
      <Input id={id} className={cn("h-10", rotulo.includes("R$") && "text-right")} {...props} />
    </Field>
  );
}

export function SelectDoComodo({
  id,
  valor,
  onChange,
  rotulo,
}: {
  id: string;
  valor: string;
  onChange: (comodo: string) => void;
  /** Sem rótulo visível, numa tabela. */
  rotulo?: string;
}) {
  return (
    <NativeSelect
      id={id}
      aria-label={rotulo}
      value={valor}
      onChange={(event) => onChange(event.target.value)}
      className="w-full [&_select]:h-10"
    >
      <NativeSelectOption value="">Sem Cômodo</NativeSelectOption>
      {comodos.map((c) => (
        <NativeSelectOption key={c}>{c}</NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

/** As quatro formas de pagamento, como um grupo de alternância colado (DESIGN.md). */
export function AlternanciaDaForma({
  valor,
  onChange,
  emGrade,
}: {
  valor: Forma;
  onChange: (forma: Forma) => void;
  /** Duas por linha, onde falta largura. */
  emGrade?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">Forma de pagamento</legend>
      <div
        className={cn(
          "grid gap-px overflow-hidden rounded-lg border border-input bg-input",
          emGrade ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4",
        )}
      >
        {formas.map((forma) => (
          <label
            key={forma.valor}
            className="flex min-h-10 cursor-pointer items-center justify-center bg-card px-2 text-center text-sm font-medium has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50 pointer-coarse:min-h-touch-target"
          >
            <input
              type="radio"
              name="forma"
              className="sr-only"
              checked={valor === forma.valor}
              onChange={() => onChange(forma.valor)}
            />
            {forma.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Em quantas parcelas, quando não é à vista, com o valor de cada uma embaixo. */
export function CampoDasParcelas({
  compra,
  onChange,
}: {
  compra: Rascunho;
  onChange: (parcelas: string) => void;
}) {
  if (compra.forma === "a-vista") return null;
  const n = Number(compra.parcelas);
  const total = centavos(compra.total);
  return (
    <Field>
      <FieldLabel htmlFor="c-parcelas">Parcelas</FieldLabel>
      <Input
        id="c-parcelas"
        inputMode="numeric"
        className="h-10"
        value={compra.parcelas}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="text-meta text-muted-foreground">
        {n > 1 && total ? `${n}× de ${reais(Math.round(total / n))}` : "1 quando não é parcelada"}
      </p>
    </Field>
  );
}

/** A confirmação de excluir, com a lista dos Bens que vão junto. */
export function ConfirmarExclusao({
  compra,
  onExcluir,
  onCancelar,
}: {
  compra: Rascunho;
  onExcluir: () => void;
  onCancelar: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
      <p className="text-[0.95rem]">
        Excluir a Compra na <strong className="font-[620]">{compra.loja}</strong> de vez? Estes Bens
        saem da Casa com ela:
      </p>
      <ul className="flex list-disc flex-col gap-0.5 pl-5 text-[0.95rem] font-[620]">
        {compra.bens.map((bem) => (
          <li key={bem.id}>{bem.nome}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button variant="destructive" onClick={onExcluir}>
          Excluir a Compra e {compra.bens.length === 1 ? "o Bem" : `os ${compra.bens.length} Bens`}
        </Button>
        <Button variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

/** A lista de detalhe do DESIGN.md: fios entre as linhas, o rótulo numa grade de 6.5rem. */
export function ListaDeDetalhe({ linhas }: { linhas: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col divide-y border-y text-[0.95rem]">
      {linhas.map(([termo, valor]) => (
        <div key={termo} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 py-2.5">
          <dt className="text-muted-foreground">{termo}</dt>
          <dd className="min-w-0">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export const dadosDaCompra = (compra: Rascunho): [string, React.ReactNode][] => [
  ["Data", dataDoCarimbo(compra.data)],
  ["Valor total", reais(centavos(compra.total) ?? 0)],
  ["Pagamento", pagamento(compra)],
];

export const dadosDoBem = (bem: BemDoRascunho): [string, React.ReactNode][] => [
  ["Cômodo", bem.comodo || "Sem Cômodo"],
  ["Marca", bem.marca || "—"],
  ["Modelo", bem.modelo || "—"],
  ["Série", bem.serie || "—"],
  ["Valor", bem.valor ? `R$ ${bem.valor}` : "—"],
];

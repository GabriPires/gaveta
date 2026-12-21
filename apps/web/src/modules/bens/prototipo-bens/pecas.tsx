// PROTÓTIPO (ticket #10): peças pequenas que as três variantes usam do mesmo jeito: os campos
// do Bem, a autoria e os valores em reais. O desenho de cada tela fica em cada variante.
import { cn } from "cn";
import { CopyIcon } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { dataDeQuemVe, dataDoCarimbo, horaDeQuemVe } from "@/lib/datas";
import type {
  AutoriaFicticia,
  BemFicticio,
  ComodoFicticio,
  DadosDoBemFicticio,
} from "@/modules/bens/prototipo-bens/dados";

const formatoDeReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function reais(centavos: number): string {
  return formatoDeReais.format(centavos / 100);
}

/** "3.499,00" ou "3499" em centavos; vazio vira `null`. */
function paraCentavos(texto: string): number | null {
  const limpo = texto.replace(/[^\d,]/g, "");
  if (limpo === "") return null;
  const [inteiro = "0", fracao = ""] = limpo.split(",");
  return Number(inteiro) * 100 + Number(fracao.padEnd(2, "0").slice(0, 2));
}

/** Um instante no relógio de quem vê, no formato do datador: "11 MAR 2026, 18:05". */
export function instante(iso: string): string {
  return `${dataDoCarimbo(dataDeQuemVe(iso))}, ${horaDeQuemVe(iso)}`;
}

/** "Frigel FX-480", ou o que houver dos dois. */
export function marcaEModelo(bem: { marca: string | null; modelo: string | null }): string {
  return [bem.marca, bem.modelo].filter(Boolean).join(" ");
}

/** Cômodo e marca com modelo, a meta de uma linha de Bem. */
export function metaDoBem(bem: BemFicticio, comodo: ComodoFicticio | null, semComodo = true) {
  return [comodo?.nome ?? (semComodo ? "Sem Cômodo" : null), marcaEModelo(bem)]
    .filter(Boolean)
    .join(" · ");
}

/** A autoria como frases: quem cadastrou e, se for outra coisa, quem alterou por último. */
export function frasesDaAutoria(autoria: AutoriaFicticia): string[] {
  const frases = [`Cadastrado por ${autoria.criadoPor} em ${instante(autoria.criadoEm)}.`];
  if (autoria.alteradoEm !== autoria.criadoEm) {
    frases.push(`Alterado por ${autoria.alteradoPor} em ${instante(autoria.alteradoEm)}.`);
  }
  return frases;
}

export function NumeroDeSerie({ valor }: { valor: string }) {
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="tracking-[0.02em] break-all">{valor}</span>
      <button
        type="button"
        aria-label="Copiar número de série"
        className="text-muted-foreground hover:text-foreground"
        onClick={() => navigator.clipboard?.writeText(valor)}
      >
        <CopyIcon className="size-4" />
      </button>
    </span>
  );
}

/** Lê os campos de `CamposDoBem` de um formulário. */
export function lerDadosDoBem(form: HTMLFormElement): DadosDoBemFicticio | null {
  const dados = new FormData(form);
  const texto = (nome: string) => String(dados.get(nome) ?? "").trim() || null;
  const nome = texto("nome");
  if (!nome) return null;
  return {
    nome,
    marca: texto("marca"),
    modelo: texto("modelo"),
    numeroDeSerie: texto("numeroDeSerie"),
    comodoId: texto("comodoId"),
    valor: paraCentavos(String(dados.get("valor") ?? "")),
  };
}

const valorEmTexto = (centavos: number | null) =>
  centavos === null ? "" : (centavos / 100).toFixed(2).replace(".", ",");

/**
 * Os campos de um Bem sem Compra: nome, marca, modelo, número de série, Cômodo e
 * valor. `duasColunas` junta marca e modelo, série e valor, lado a lado.
 */
export function CamposDoBem({
  bem,
  comodos,
  comodoInicial,
  duasColunas,
  idPrefixo,
}: {
  bem?: DadosDoBemFicticio;
  comodos: ComodoFicticio[];
  comodoInicial?: string | null;
  duasColunas?: boolean;
  idPrefixo: string;
}) {
  const id = (campo: string) => `${idPrefixo}-${campo}`;
  const par = cn("flex flex-col gap-5", duasColunas && "lg:grid lg:grid-cols-2 lg:gap-4");
  return (
    <div className="flex flex-col gap-5">
      <Field>
        <FieldLabel htmlFor={id("nome")}>Nome</FieldLabel>
        <Input
          id={id("nome")}
          name="nome"
          required
          defaultValue={bem?.nome}
          placeholder="Geladeira, sofá, notebook…"
          className="h-10"
        />
      </Field>
      <div className={par}>
        <Field>
          <FieldLabel htmlFor={id("marca")}>Marca</FieldLabel>
          <Input id={id("marca")} name="marca" defaultValue={bem?.marca ?? ""} className="h-10" />
        </Field>
        <Field>
          <FieldLabel htmlFor={id("modelo")}>Modelo</FieldLabel>
          <Input
            id={id("modelo")}
            name="modelo"
            defaultValue={bem?.modelo ?? ""}
            className="h-10"
          />
        </Field>
      </div>
      <div className={par}>
        <Field>
          <FieldLabel htmlFor={id("serie")}>Número de série</FieldLabel>
          <Input
            id={id("serie")}
            name="numeroDeSerie"
            defaultValue={bem?.numeroDeSerie ?? ""}
            className="h-10"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={id("valor")}>Valor (R$)</FieldLabel>
          <Input
            id={id("valor")}
            name="valor"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={valorEmTexto(bem?.valor ?? null)}
            className="h-10 text-right"
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor={id("comodo")}>Cômodo</FieldLabel>
        <NativeSelect
          id={id("comodo")}
          name="comodoId"
          defaultValue={bem?.comodoId ?? comodoInicial ?? ""}
          className="w-full [&_select]:h-10"
        >
          <NativeSelectOption value="">Sem Cômodo</NativeSelectOption>
          {comodos.map((comodo) => (
            <NativeSelectOption key={comodo.id} value={comodo.id}>
              {comodo.nome}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
    </div>
  );
}

// PROTÓTIPO (ticket #4), direção A: cadastro de uma nova Compra com Bens.
import {
  CameraIcon,
  FileCodeIcon,
  PaperclipIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { comodos, novaCompra } from "../dados";
import { brl, data, valor } from "../formato";
import { Carimbo } from "./carimbo";
import { Casca, TituloDeSecao } from "./casca";

const c = novaCompra;
const somaDosBens = c.bens.reduce((s, b) => s + b.valor, 0);

export function CompraCarimbo() {
  return (
    <Casca
      secao="bens"
      semBarraInferior
      cabecalhoCelular={
        <div className="flex h-14 items-center justify-between px-2">
          <button
            type="button"
            aria-label="Cancelar"
            className="flex size-11 items-center justify-center"
          >
            <XIcon className="size-5" />
          </button>
          <span className="font-[680]">Nova Compra</span>
          <span className="size-11" />
        </div>
      }
      celular={<Celular />}
      desktop={<Desktop />}
    />
  );
}

function FormaDePagamento() {
  return (
    <ToggleGroup
      variant="outline"
      spacing={0}
      defaultValue={[c.forma]}
      className="grid w-full grid-cols-2 lg:flex"
    >
      <ToggleGroupItem
        value="vista"
        className="data-[pressed]:bg-accent data-[pressed]:text-accent-foreground lg:flex-1"
      >
        À vista
      </ToggleGroupItem>
      <ToggleGroupItem
        value="cartao"
        className="data-[pressed]:bg-accent data-[pressed]:text-accent-foreground lg:flex-1"
      >
        Cartão
      </ToggleGroupItem>
      <ToggleGroupItem
        value="carne"
        className="data-[pressed]:bg-accent data-[pressed]:text-accent-foreground lg:flex-1"
      >
        Carnê ou boleto
      </ToggleGroupItem>
      <ToggleGroupItem
        value="financiamento"
        className="data-[pressed]:bg-accent data-[pressed]:text-accent-foreground lg:flex-1"
      >
        Financiamento
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

function CamposDaCompra({ id }: { id: string }) {
  return (
    <FieldGroup className="gap-4">
      <Field>
        <FieldLabel htmlFor={`${id}-loja`}>Loja</FieldLabel>
        <Input id={`${id}-loja`} defaultValue={c.loja} className="lg:h-9" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor={`${id}-data`}>Data</FieldLabel>
          <Input id={`${id}-data`} defaultValue={data(c.data)} className="lg:h-9" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-total`}>Valor total (R$)</FieldLabel>
          <Input id={`${id}-total`} defaultValue={valor(c.total)} className="text-right lg:h-9" />
        </Field>
      </div>
      <Field>
        <FieldLabel>Forma de pagamento</FieldLabel>
        <FormaDePagamento />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-parcelas`}>Parcelas</FieldLabel>
        <NativeSelect id={`${id}-parcelas`} defaultValue="3" className="w-full lg:[&_select]:h-9">
          {[1, 2, 3, 4, 5, 6, 10, 12].map((n) => (
            <NativeSelectOption key={n} value={String(n)}>
              {n === 1 ? "Sem parcelas" : `${n} parcelas de ${brl(Math.round(c.total / n))}`}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldDescription>
          No cartão, as parcelas ficam só na Compra: a fatura já traz cada uma.
        </FieldDescription>
      </Field>
    </FieldGroup>
  );
}

function Conferencia() {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-card px-4 py-3 ring-1 ring-border">
      <p className="text-[0.92rem]">
        Soma dos Bens <strong className="font-[700]">{brl(somaDosBens)}</strong>
        <span className="text-muted-foreground"> de {brl(c.total)}</span>
      </p>
      <Carimbo
        tinta="violeta"
        tamanho="pequeno"
        linhas={["Confere"]}
        className="rotate-[-3deg] text-[0.95rem]"
      />
    </div>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-7 px-4 pt-5">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-14 flex-col gap-1 text-[0.82rem]">
          <FileCodeIcon />
          Importar XML da NF-e
        </Button>
        <Button variant="outline" className="h-14 flex-col gap-1 text-[0.82rem]">
          <CameraIcon />
          Fotografar a nota
        </Button>
      </div>
      <CamposDaCompra id="m" />
      <section className="flex flex-col gap-3">
        <TituloDeSecao>Bens desta Compra</TituloDeSecao>
        <ul className="flex flex-col divide-y rounded-md bg-card ring-1 ring-border">
          {c.bens.map((bem) => (
            <li key={bem.nome} className="flex items-start gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-[620]">{bem.nome}</p>
                <p className="text-[0.88rem] text-muted-foreground">
                  {bem.marca} {bem.modelo} · {bem.comodo}
                </p>
                <p className="text-[0.88rem] text-muted-foreground">
                  Garantia do fabricante: {bem.garantia} meses, até 03/12/2027
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-[620]">{brl(bem.valor)}</span>
                <button
                  type="button"
                  aria-label={`Editar ${bem.nome}`}
                  className="flex size-9 items-center justify-center text-muted-foreground"
                >
                  <PencilIcon className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Button variant="outline" className="w-full">
          <PlusIcon data-icon="inline-start" />
          Adicionar Bem
        </Button>
        <Conferencia />
      </section>
      <div className="fixed inset-x-0 bottom-0 border-t bg-card px-4 py-3">
        <Button className="w-full">Salvar Compra</Button>
      </div>
    </div>
  );
}

function Desktop() {
  return (
    <div className="flex flex-col gap-7 px-10 py-8">
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[2rem] leading-tight font-[720]">Nova Compra</h1>
          <p className="mt-1 text-pretty text-muted-foreground">
            Os Bens entram junto com a Compra que os trouxe.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 px-4">
            Cancelar
          </Button>
          <Button className="h-10 px-4">Salvar Compra</Button>
        </div>
      </header>

      <div className="flex items-center justify-between gap-6 rounded-md border border-dashed border-input bg-card px-5 py-4">
        <p className="text-[0.95rem] text-pretty">
          <strong className="font-[650]">Tem o XML da NF-e?</strong>{" "}
          <span className="text-muted-foreground">
            A loja, a data, o valor e os Bens entram sozinhos, e você revisa antes de salvar.
          </span>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" className="h-9">
            <FileCodeIcon data-icon="inline-start" />
            Importar XML
          </Button>
          <Button variant="outline" className="h-9">
            <PaperclipIcon data-icon="inline-start" />
            Anexar nota
          </Button>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <TituloDeSecao>Compra</TituloDeSecao>
        <FieldGroup className="grid grid-cols-[1.4fr_0.8fr_0.8fr_1.1fr] gap-x-4 gap-y-4 rounded-md bg-card p-5 ring-1 ring-border">
          <Field>
            <FieldLabel htmlFor="d-loja">Loja</FieldLabel>
            <Input id="d-loja" defaultValue={c.loja} className="h-9" />
          </Field>
          <Field>
            <FieldLabel htmlFor="d-data">Data</FieldLabel>
            <Input id="d-data" defaultValue={data(c.data)} className="h-9" />
          </Field>
          <Field>
            <FieldLabel htmlFor="d-total">Valor total (R$)</FieldLabel>
            <Input id="d-total" defaultValue={valor(c.total)} className="h-9 text-right" />
          </Field>
          <Field>
            <FieldLabel htmlFor="d-parcelas">Parcelas</FieldLabel>
            <NativeSelect id="d-parcelas" defaultValue="3" className="w-full [&_select]:h-9">
              {[1, 2, 3, 4, 5, 6, 10, 12].map((n) => (
                <NativeSelectOption key={n} value={String(n)}>
                  {n === 1 ? "Sem parcelas" : `${n} × ${brl(Math.round(c.total / n))}`}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field className="col-span-2">
            <FieldLabel>Forma de pagamento</FieldLabel>
            <FormaDePagamento />
          </Field>
          <p className="col-span-2 self-end pb-2 text-[0.88rem] text-muted-foreground">
            No cartão, as parcelas ficam só na Compra: a fatura já traz cada uma. Carnê, boleto e
            financiamento geram uma Conta por parcela.
          </p>
        </FieldGroup>
      </section>

      <section className="flex flex-col gap-4">
        <TituloDeSecao>Bens desta Compra</TituloDeSecao>
        <table className="w-full border-collapse overflow-hidden rounded-md bg-card text-left text-[0.92rem] ring-1 ring-border">
          <thead className="border-b text-[0.8rem] text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 font-[560]">Bem</th>
              <th className="px-3 py-2.5 font-[560]">Marca e modelo</th>
              <th className="px-3 py-2.5 font-[560]">Cômodo</th>
              <th className="px-3 py-2.5 font-[560]">Garantia</th>
              <th className="px-3 py-2.5 text-right font-[560]">Valor (R$)</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {c.bens.map((bem) => (
              <tr key={bem.nome} className="border-t first:border-t-0 align-top">
                <td className="px-3 py-2.5">
                  <Input aria-label="Nome do Bem" defaultValue={bem.nome} className="h-9" />
                </td>
                <td className="px-3 py-2.5">
                  <Input
                    aria-label="Marca e modelo"
                    defaultValue={`${bem.marca} ${bem.modelo}`}
                    className="h-9"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <NativeSelect aria-label="Cômodo" defaultValue={bem.comodo} className="w-full">
                    {comodos.map((cm) => (
                      <NativeSelectOption key={cm}>{cm}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                </td>
                <td className="px-3 py-2.5">
                  <NativeSelect
                    aria-label="Garantia do fabricante"
                    defaultValue={bem.garantia}
                    className="w-full"
                  >
                    {["3", "6", "12", "24"].map((m) => (
                      <NativeSelectOption key={m} value={m}>
                        {m} meses
                      </NativeSelectOption>
                    ))}
                    <NativeSelectOption value="outra">Outra</NativeSelectOption>
                  </NativeSelect>
                  <p className="mt-1 px-1 text-[0.8rem] text-muted-foreground">até 03/12/2027</p>
                </td>
                <td className="px-3 py-2.5">
                  <Input
                    aria-label="Valor do Bem"
                    defaultValue={valor(bem.valor)}
                    className="h-9 text-right"
                  />
                </td>
                <td className="py-2.5 pr-2">
                  <button
                    type="button"
                    aria-label={`Remover ${bem.nome}`}
                    className="flex size-9 items-center justify-center text-muted-foreground hover:text-destructive"
                  >
                    <Trash2Icon className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-start justify-between gap-6">
          <Button variant="outline" className="h-9">
            <PlusIcon data-icon="inline-start" />
            Adicionar Bem
          </Button>
          <div className="w-[24rem]">
            <Conferencia />
          </div>
        </div>
      </section>
    </div>
  );
}

// PROTÓTIPO (ticket #4), direção B: cadastro de uma nova Compra com Bens.
import { CameraIcon, FileCodeIcon, PaperclipIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { comodos, novaCompra } from "../dados";
import { brl, data, valor } from "../formato";
import { Casca, Titulo, TituloDeSecao } from "./casca";

const c = novaCompra;
const somaDosBens = c.bens.reduce((s, b) => s + b.valor, 0);

export function CompraEtiqueta() {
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
          <span className="cond text-[1.15rem] font-bold tracking-[0.06em] uppercase">
            Nova Compra
          </span>
          <span className="size-11" />
        </div>
      }
      celular={<Celular />}
      desktop={<Desktop />}
    />
  );
}

const pressionado =
  "data-[pressed]:border-foreground data-[pressed]:bg-foreground data-[pressed]:text-background";

function FormaDePagamento({ className }: { className?: string }) {
  return (
    <ToggleGroup variant="outline" spacing={0} defaultValue={[c.forma]} className={className}>
      <ToggleGroupItem value="vista" className={`flex-1 ${pressionado}`}>
        À vista
      </ToggleGroupItem>
      <ToggleGroupItem value="cartao" className={`flex-1 ${pressionado}`}>
        Cartão
      </ToggleGroupItem>
      <ToggleGroupItem value="carne" className={`flex-1 ${pressionado}`}>
        Carnê ou boleto
      </ToggleGroupItem>
      <ToggleGroupItem value="financiamento" className={`flex-1 ${pressionado}`}>
        Financiamento
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

/** A conferência como faixa da etiqueta: verde quando a soma bate com o total. */
function Conferencia() {
  return (
    <figure className="border-2 border-foreground bg-card">
      <figcaption className="cond bg-(--faixa) px-3 py-1.5 text-[1rem] font-bold tracking-[0.08em] text-white uppercase">
        Conferência
      </figcaption>
      <dl className="divide-y px-3 text-[0.95rem]">
        <div className="flex justify-between py-1.5">
          <dt>Valor total da Compra</dt>
          <dd className="font-medium">{brl(c.total)}</dd>
        </div>
        <div className="flex justify-between py-1.5">
          <dt>Soma dos {c.bens.length} Bens</dt>
          <dd className="font-medium">{brl(somaDosBens)}</dd>
        </div>
      </dl>
      <div className="flex h-9 items-center gap-2 px-3 pb-3">
        <div
          className="cond flex h-full flex-1 items-center pl-2.5 text-[0.95rem] font-bold tracking-[0.05em] text-white uppercase"
          style={{
            background: "var(--nota-a)",
            clipPath:
              "polygon(0 0, calc(100% - 0.7rem) 0, 100% 50%, calc(100% - 0.7rem) 100%, 0 100%)",
          }}
        >
          Diferença {brl(c.total - somaDosBens)}
        </div>
        <div
          className="cond flex h-full items-center bg-(--faixa) pr-3 pl-5 text-[0.95rem] font-bold tracking-[0.05em] text-white uppercase"
          style={{ clipPath: "polygon(0.7rem 0, 100% 0, 100% 100%, 0.7rem 100%, 0 50%)" }}
        >
          Confere
        </div>
      </div>
    </figure>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-6 px-4 pt-5">
      <div className="flex flex-col gap-2">
        <button
          type="button"
          className="flex items-center gap-3 border-2 border-foreground bg-card px-4 py-3 text-left"
        >
          <FileCodeIcon className="size-6 shrink-0" />
          <span>
            <span className="cond block text-[1.1rem] font-bold tracking-[0.04em] uppercase">
              Importar XML da NF-e
            </span>
            <span className="text-[0.9rem] text-muted-foreground">
              A loja, a data e os itens vêm preenchidos.
            </span>
          </span>
        </button>
        <Button variant="outline">
          <CameraIcon data-icon="inline-start" />
          Fotografar a nota
        </Button>
      </div>
      <FieldSeparator className="bg-background [&_[data-slot=field-separator-content]]:bg-background">
        ou preencha à mão
      </FieldSeparator>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="bm-loja">Loja</FieldLabel>
          <Input id="bm-loja" defaultValue={c.loja} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="bm-data">Data</FieldLabel>
            <Input id="bm-data" defaultValue={data(c.data)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="bm-total">Valor total (R$)</FieldLabel>
            <Input id="bm-total" defaultValue={valor(c.total)} className="text-right" />
          </Field>
        </div>
        <Field>
          <FieldLabel>Forma de pagamento</FieldLabel>
          <FormaDePagamento className="grid w-full grid-cols-2" />
        </Field>
        <Field>
          <FieldLabel htmlFor="bm-parcelas">Parcelas</FieldLabel>
          <NativeSelect id="bm-parcelas" defaultValue="3" className="w-full">
            {[1, 2, 3, 6, 10, 12].map((n) => (
              <NativeSelectOption key={n} value={String(n)}>
                {n === 1 ? "Sem parcelas" : `${n} × ${brl(Math.round(c.total / n))}`}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldDescription>No cartão, as parcelas ficam só na Compra.</FieldDescription>
        </Field>
      </FieldGroup>
      <section className="flex flex-col">
        <TituloDeSecao>Bens desta Compra</TituloDeSecao>
        <ul className="divide-y">
          {c.bens.map((bem) => (
            <li key={bem.nome} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="font-semibold">{bem.nome}</p>
                <p className="text-[0.9rem] text-muted-foreground">
                  {bem.marca} {bem.modelo} · {bem.comodo} · Garantia de {bem.garantia} meses
                </p>
              </div>
              <span className="font-medium whitespace-nowrap">{brl(bem.valor)}</span>
            </li>
          ))}
        </ul>
        <Button variant="outline" className="mt-1 w-full">
          <PlusIcon data-icon="inline-start" />
          Adicionar Bem
        </Button>
      </section>
      <Conferencia />
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-foreground bg-card px-4 py-3">
        <Button className="w-full">Salvar Compra</Button>
      </div>
    </div>
  );
}

function Desktop() {
  return (
    <div className="mx-auto grid w-full max-w-[80rem] grid-cols-[1fr_20rem] gap-10 px-8 py-8">
      <div className="flex flex-col gap-7">
        <header className="flex items-end justify-between gap-6">
          <div>
            <Titulo>Nova Compra</Titulo>
            <p className="mt-1.5 text-muted-foreground">
              Os Bens entram junto com a Compra que os trouxe.
            </p>
          </div>
        </header>
        <section className="flex flex-col gap-4">
          <TituloDeSecao>Compra</TituloDeSecao>
          <FieldGroup className="grid grid-cols-[1.5fr_1fr_1fr] gap-4">
            <Field>
              <FieldLabel htmlFor="bd-loja">Loja</FieldLabel>
              <Input id="bd-loja" defaultValue={c.loja} className="h-9" />
            </Field>
            <Field>
              <FieldLabel htmlFor="bd-data">Data</FieldLabel>
              <Input id="bd-data" defaultValue={data(c.data)} className="h-9" />
            </Field>
            <Field>
              <FieldLabel htmlFor="bd-total">Valor total (R$)</FieldLabel>
              <Input id="bd-total" defaultValue={valor(c.total)} className="h-9 text-right" />
            </Field>
            <Field className="col-span-2">
              <FieldLabel>Forma de pagamento</FieldLabel>
              <FormaDePagamento className="w-full" />
            </Field>
            <Field>
              <FieldLabel htmlFor="bd-parcelas">Parcelas</FieldLabel>
              <NativeSelect id="bd-parcelas" defaultValue="3" className="w-full">
                {[1, 2, 3, 6, 10, 12].map((n) => (
                  <NativeSelectOption key={n} value={String(n)}>
                    {n === 1 ? "Sem parcelas" : `${n} × ${brl(Math.round(c.total / n))}`}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          </FieldGroup>
        </section>

        <section className="flex flex-col gap-2">
          <TituloDeSecao>Bens desta Compra</TituloDeSecao>
          <table className="w-full text-left text-[0.95rem]">
            <thead className="cond text-[0.85rem] tracking-[0.05em] text-muted-foreground uppercase">
              <tr className="border-b">
                <th className="w-[28%] py-2 pr-3 font-semibold">Bem</th>
                <th className="w-[20%] py-2 pr-3 font-semibold">Marca e modelo</th>
                <th className="w-[17%] py-2 pr-3 font-semibold">Cômodo</th>
                <th className="w-[15%] py-2 pr-3 font-semibold">Garantia</th>
                <th className="w-[14%] py-2 pr-3 text-right font-semibold">Valor (R$)</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {c.bens.map((bem) => (
                <tr key={bem.nome} className="border-b">
                  <td className="py-2 pr-3">
                    <Input aria-label="Nome do Bem" defaultValue={bem.nome} className="h-9" />
                  </td>
                  <td className="py-2 pr-3">
                    <Input
                      aria-label="Marca e modelo"
                      defaultValue={`${bem.marca} ${bem.modelo}`}
                      className="h-9"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <NativeSelect aria-label="Cômodo" defaultValue={bem.comodo} className="w-full">
                      {comodos.map((cm) => (
                        <NativeSelectOption key={cm}>{cm}</NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </td>
                  <td className="py-2 pr-3">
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
                  </td>
                  <td className="py-2 pr-3">
                    <Input
                      aria-label="Valor do Bem"
                      defaultValue={valor(bem.valor)}
                      className="h-9 text-right"
                    />
                  </td>
                  <td className="py-2">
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
          <Button variant="outline" className="h-9 self-start">
            <PlusIcon data-icon="inline-start" />
            Adicionar Bem
          </Button>
        </section>
      </div>

      <aside className="flex flex-col gap-5 pt-1">
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 flex-1">
            Cancelar
          </Button>
          <Button className="h-10 flex-1">Salvar Compra</Button>
        </div>
        <section className="flex flex-col gap-3">
          <TituloDeSecao>Nota fiscal</TituloDeSecao>
          <Button variant="outline" className="h-10 justify-start">
            <FileCodeIcon data-icon="inline-start" />
            Importar XML da NF-e
          </Button>
          <div className="flex h-24 flex-col items-center justify-center gap-1 border-2 border-dashed border-input text-center text-[0.9rem] text-muted-foreground">
            <PaperclipIcon className="size-4" />
            Arraste a foto ou o PDF da nota
          </div>
        </section>
        <Conferencia />
      </aside>
    </div>
  );
}

// PROTÓTIPO (ticket #4), direção A: Contas do mês, a pagar e pagas.
import { cn } from "cn";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PaperclipIcon,
  PlusIcon,
  RepeatIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { aPagar, type Conta, contaAtrasada, hoje, pagas, totalAPagar, totalPago } from "../dados";
import { brl, data, valor } from "../formato";
import { CarimboConta, Dia } from "./carimbo";
import { Casca } from "./casca";

export function ContasCarimbo() {
  return <Casca secao="contas" celular={<Celular />} desktop={<Desktop />} />;
}

function Mes({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button variant="ghost" size="icon" aria-label="Mês anterior">
        <ChevronLeftIcon />
      </Button>
      <span className="min-w-[9.5rem] text-center font-[650]">Dezembro de 2026</span>
      <Button variant="ghost" size="icon" aria-label="Próximo mês">
        <ChevronRightIcon />
      </Button>
    </div>
  );
}

/** A atrasada de novembro entra primeiro na lista do mês, com a ação na linha. */
const listaAPagar = [contaAtrasada, ...aPagar];
const totalDaLista = contaAtrasada.valor + totalAPagar;

function LinhaDeConta({ conta }: { conta: Conta }) {
  return (
    <li className="px-4 py-3">
      <div className="flex items-center gap-3">
        <Dia iso={conta.vencimento} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-[620]">{conta.descricao}</p>
          <p className="truncate text-[0.85rem] text-muted-foreground">{conta.detalhe}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="font-[620] whitespace-nowrap">
            {brl(conta.pagamento?.valor ?? conta.valor)}
          </span>
          {conta.estimado && conta.situacao !== "paga" ? (
            <span className="text-[0.78rem] text-muted-foreground">valor estimado</span>
          ) : (
            <CarimboConta conta={conta} />
          )}
        </div>
      </div>
      {conta.situacao === "atrasada" && <Button className="mt-3 w-full">Marcar como paga</Button>}
    </li>
  );
}

function Total({ rotulo, centavos }: { rotulo: string; centavos: number }) {
  return (
    <li className="flex items-baseline justify-between gap-3 px-4 py-3 text-[0.94rem]">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="font-[700] whitespace-nowrap">{brl(centavos)}</span>
    </li>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-4 pt-3">
      <Mes className="justify-center" />
      <Tabs defaultValue="apagar" className="gap-0">
        <TabsList className="mx-4 w-[calc(100%-2rem)]">
          <TabsTrigger value="apagar">A pagar ({listaAPagar.length})</TabsTrigger>
          <TabsTrigger value="pagas">Pagas ({pagas.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="apagar">
          <ul className="mt-3 divide-y border-y bg-card">
            {listaAPagar.map((conta) => (
              <LinhaDeConta key={conta.id} conta={conta} />
            ))}
            <Total rotulo="Total a pagar" centavos={totalDaLista} />
          </ul>
        </TabsContent>
        <TabsContent value="pagas">
          <ul className="mt-3 divide-y border-y bg-card">
            {pagas.map((conta) => (
              <LinhaDeConta key={conta.id} conta={conta} />
            ))}
            <Total rotulo="Total pago" centavos={totalPago} />
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Desktop() {
  const selecionada = contaAtrasada;
  return (
    <div className="grid min-h-svh grid-cols-[1fr_23rem]">
      <div className="flex flex-col gap-6 px-8 py-8">
        <header className="flex items-start justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[2rem] leading-tight font-[720]">Contas</h1>
            <Mes className="-ml-2" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-10 px-4">
              <RepeatIcon data-icon="inline-start" />
              Recorrências
            </Button>
            <Button className="h-10 px-4">
              <PlusIcon data-icon="inline-start" />
              Nova Conta
            </Button>
          </div>
        </header>

        <table className="w-full border-collapse overflow-hidden rounded-md bg-card text-left ring-1 ring-border">
          <thead className="border-b text-[0.8rem] text-muted-foreground">
            <tr>
              <th className="w-20 px-4 py-2.5 text-center font-[560]">Vence</th>
              <th className="px-4 py-2.5 font-[560]">Conta</th>
              <th className="px-4 py-2.5 text-right font-[560]">Valor</th>
              <th className="px-4 py-2.5 font-[560]">Situação</th>
            </tr>
          </thead>
          <tbody>
            {[...listaAPagar, ...pagas].map((conta) => (
              <tr
                key={conta.id}
                aria-selected={conta.id === selecionada.id}
                className={cn(
                  "border-t first:border-t-0 aria-selected:bg-accent",
                  conta.situacao === "paga" && "text-muted-foreground",
                )}
              >
                <td className="px-4 py-2.5">
                  <Dia iso={conta.vencimento} className="mx-auto" />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn("font-[620]", conta.situacao !== "paga" && "text-foreground")}
                  >
                    {conta.descricao}
                  </span>
                  <span className="block text-[0.85rem] text-muted-foreground">
                    <span className="whitespace-nowrap">{conta.detalhe} ·</span>{" "}
                    <span className="whitespace-nowrap">{conta.origem}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {brl(conta.pagamento?.valor ?? conta.valor)}
                  {conta.estimado && conta.situacao !== "paga" && (
                    <span className="block text-[0.78rem] text-muted-foreground">estimado</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <CarimboConta conta={conta} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-double border-foreground/25">
            <tr>
              <td />
              <td className="px-4 pt-3 pb-1 text-muted-foreground">
                A pagar ({listaAPagar.length})
              </td>
              <td className="px-4 pt-3 pb-1 text-right font-[700] whitespace-nowrap">
                {brl(totalDaLista)}
              </td>
              <td />
            </tr>
            <tr>
              <td />
              <td className="px-4 pt-1 pb-3 text-muted-foreground">Pagas ({pagas.length})</td>
              <td className="px-4 pt-1 pb-3 text-right font-[700] whitespace-nowrap">
                {brl(totalPago)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      <aside className="sticky top-0 flex h-svh flex-col gap-6 border-l bg-card px-6 py-8">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[1.5rem] leading-tight font-[720]">
              {selecionada.descricao} · {selecionada.detalhe.toLowerCase()}
            </h2>
            <p className="text-[0.9rem] text-muted-foreground">{selecionada.origem}</p>
          </div>
          <div className="flex items-center gap-4">
            <CarimboConta conta={selecionada} tamanho="normal" />
            <dl className="text-[0.9rem]">
              <dt className="sr-only">Vencimento</dt>
              <dd>Venceu em {data(selecionada.vencimento)}</dd>
              <dt className="sr-only">Valor</dt>
              <dd className="text-[1.25rem] font-[700]">{brl(selecionada.valor)}</dd>
            </dl>
          </div>
        </div>
        <form className="flex flex-col gap-5 border-t pt-6">
          <h3 className="font-[680]">Marcar como paga</h3>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="c-data">Data do pagamento</FieldLabel>
              <Input id="c-data" defaultValue={data(hoje)} className="h-10" />
            </Field>
            <Field>
              <FieldLabel htmlFor="c-valor">Valor pago (R$)</FieldLabel>
              <Input
                id="c-valor"
                defaultValue={valor(selecionada.valor)}
                className="h-10 text-right"
              />
            </Field>
            <Field>
              <FieldLabel>Comprovante</FieldLabel>
              <button
                type="button"
                className="flex h-20 items-center justify-center gap-2 rounded-md border border-dashed border-input text-[0.9rem] text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <PaperclipIcon className="size-4" />
                Anexar foto ou PDF
              </button>
            </Field>
          </FieldGroup>
          <Button type="button" className="h-10">
            Marcar como paga
          </Button>
        </form>
        <p className="mt-auto text-[0.82rem] text-muted-foreground">
          Gerada pela Recorrência “Internet”, todo dia 28. Editar a Recorrência muda só as próximas
          Contas.
        </p>
      </aside>
    </div>
  );
}

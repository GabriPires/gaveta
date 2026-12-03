// PROTÓTIPO (ticket #4), direção A: Painel de Pendências.
import { cn } from "cn";
import { PaperclipIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { contaAtrasada, hoje, pagas, pendenciasDeContas, pendenciasDeGarantias } from "../dados";
import { brl, data, datador, valor } from "../formato";
import { Carimbo, CarimboConta, CarimboGarantia, Dia } from "./carimbo";
import { Casca, TituloDeSecao } from "./casca";

export function PainelCarimbo() {
  return <Casca secao="painel" celular={<Celular />} desktop={<Desktop />} />;
}

function Celular() {
  return (
    <div className="flex flex-col gap-7 pt-5">
      <div className="px-4">
        <h1 className="text-[1.75rem] leading-tight font-[720]">Pendências</h1>
        <p className="mt-1 text-pretty text-muted-foreground">
          3 Contas e 2 Garantias pedem atenção.
        </p>
      </div>

      <section className="flex flex-col gap-2">
        <TituloDeSecao className="px-4">Contas</TituloDeSecao>
        <ul className="border-y bg-card">
          {pendenciasDeContas.map((conta, i) => (
            <li key={conta.id} className={cn("px-4 py-3.5", i > 0 && "border-t")}>
              <div className="flex items-center gap-3">
                <Dia iso={conta.vencimento} />
                <div className="min-w-0 flex-1">
                  <p className="font-[620]">
                    {conta.descricao}{" "}
                    <span className="font-normal text-muted-foreground">· {conta.detalhe}</span>
                  </p>
                  <p className="text-[0.9rem] text-muted-foreground">{brl(conta.valor)}</p>
                </div>
                <CarimboConta conta={conta} />
              </div>
              {conta.situacao === "atrasada" && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button>Marcar como paga</Button>
                  <Button variant="outline">Ver Conta</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <TituloDeSecao className="px-4">Garantias acabando</TituloDeSecao>
        <ul className="border-y bg-card">
          {pendenciasDeGarantias.map((bem, i) => (
            <li
              key={bem.id}
              className={cn("flex items-center gap-3 px-4 py-3.5", i > 0 && "border-t")}
            >
              <Dia iso={bem.cobertoAte ?? ""} comAno />
              <div className="min-w-0 flex-1">
                <p className="font-[620] text-pretty">{bem.nome}</p>
                <p className="text-[0.9rem] text-muted-foreground">{bem.comodo}</p>
              </div>
              <CarimboGarantia bem={bem} />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <TituloDeSecao className="px-4">Pagas nesta semana</TituloDeSecao>
        <ul className="border-y bg-card">
          {pagas.map((conta, i) => (
            <li
              key={conta.id}
              className={cn("flex items-center gap-3 px-4 py-3.5", i > 0 && "border-t")}
            >
              <Dia iso={conta.vencimento} />
              <div className="min-w-0 flex-1">
                <p className="font-[620]">{conta.descricao}</p>
                <p className="text-[0.9rem] text-muted-foreground">
                  {brl(conta.pagamento?.valor ?? 0)}
                </p>
              </div>
              <CarimboConta conta={conta} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Desktop() {
  const selecionada = contaAtrasada;
  return (
    <div className="grid min-h-svh grid-cols-[1fr_23rem]">
      <div className="flex flex-col gap-8 px-10 py-8">
        <header className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-[2rem] leading-tight font-[720]">Pendências</h1>
            <p className="mt-1 text-pretty text-muted-foreground">
              3 Contas e 2 Garantias pedem atenção.
            </p>
          </div>
          <Carimbo tinta="violeta" linhas={["Hoje", datador(hoje)]} />
        </header>

        <section className="flex flex-col gap-3">
          <TituloDeSecao
            acao={
              <a
                href="#prototipo"
                className="text-[0.9rem] font-[560] text-primary underline-offset-4 hover:underline"
              >
                Todas as Contas de dezembro
              </a>
            }
          >
            Contas
          </TituloDeSecao>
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
              {pendenciasDeContas.map((conta) => (
                <tr
                  key={conta.id}
                  aria-selected={conta.id === selecionada.id}
                  className="border-t first:border-t-0 aria-selected:bg-accent"
                >
                  <td className="px-4 py-2.5">
                    <Dia iso={conta.vencimento} className="mx-auto" />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-[620]">{conta.descricao}</span>
                    <span className="block text-[0.85rem] text-muted-foreground">
                      {conta.detalhe}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">{brl(conta.valor)}</td>
                  <td className="px-4 py-2">
                    <CarimboConta conta={conta} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex flex-col gap-3">
          <TituloDeSecao>Garantias acabando</TituloDeSecao>
          <table className="w-full border-collapse overflow-hidden rounded-md bg-card text-left ring-1 ring-border">
            <thead className="border-b text-[0.8rem] text-muted-foreground">
              <tr>
                <th className="w-20 px-4 py-2.5 text-center font-[560]">Termina</th>
                <th className="px-4 py-2.5 font-[560]">Bem</th>
                <th className="px-4 py-2.5 font-[560]">Cômodo</th>
                <th className="px-4 py-2.5 font-[560]">Situação</th>
              </tr>
            </thead>
            <tbody>
              {pendenciasDeGarantias.map((bem) => (
                <tr key={bem.id} className="border-t first:border-t-0">
                  <td className="px-4 py-2.5">
                    <Dia iso={bem.cobertoAte ?? ""} comAno className="mx-auto" />
                  </td>
                  <td className="px-4 py-3 font-[620]">{bem.nome}</td>
                  <td className="px-4 py-3">{bem.comodo}</td>
                  <td className="px-4 py-2">
                    <CarimboGarantia bem={bem} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex flex-col gap-3">
          <TituloDeSecao>Pagas nesta semana</TituloDeSecao>
          <table className="w-full border-collapse overflow-hidden rounded-md bg-card text-left ring-1 ring-border">
            <thead className="border-b text-[0.8rem] text-muted-foreground">
              <tr>
                <th className="w-20 px-4 py-2.5 text-center font-[560]">Venceu</th>
                <th className="px-4 py-2.5 font-[560]">Conta</th>
                <th className="px-4 py-2.5 text-right font-[560]">Valor pago</th>
                <th className="px-4 py-2.5 font-[560]">Situação</th>
              </tr>
            </thead>
            <tbody>
              {pagas.map((conta) => (
                <tr key={conta.id} className="border-t text-muted-foreground first:border-t-0">
                  <td className="px-4 py-2.5">
                    <Dia iso={conta.vencimento} className="mx-auto" />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-[620] text-foreground">{conta.descricao}</span>
                    <span className="block text-[0.85rem]">{conta.detalhe}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {brl(conta.pagamento?.valor ?? 0)}
                  </td>
                  <td className="px-4 py-2">
                    <CarimboConta conta={conta} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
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
              <FieldLabel htmlFor="a-data">Data do pagamento</FieldLabel>
              <Input id="a-data" defaultValue={data(hoje)} className="h-10" />
            </Field>
            <Field>
              <FieldLabel htmlFor="a-valor">Valor pago (R$)</FieldLabel>
              <Input
                id="a-valor"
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
      </aside>
    </div>
  );
}

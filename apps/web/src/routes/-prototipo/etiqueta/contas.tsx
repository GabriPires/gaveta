// PROTÓTIPO (ticket #4), direção B: Contas do mês, a pagar e pagas.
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
import {
  aPagar,
  type Conta,
  contaAtrasada,
  contasDoMes,
  hoje,
  pagas,
  totalAPagar,
  totalPago,
} from "../dados";
import { brl, data, diaMes, valor } from "../formato";
import { Casca, Titulo, TituloDeSecao } from "./casca";
import { corDaConta, SetaDaConta } from "./regua";

export function ContasEtiqueta() {
  return <Casca secao="contas" celular={<Celular />} desktop={<Desktop />} />;
}

function Mes({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button variant="outline" size="icon" aria-label="Mês anterior">
        <ChevronLeftIcon />
      </Button>
      <span className="cond min-w-[10rem] text-center text-[1.2rem] font-bold tracking-[0.05em] uppercase">
        Dezembro 2026
      </span>
      <Button variant="outline" size="icon" aria-label="Próximo mês">
        <ChevronRightIcon />
      </Button>
    </div>
  );
}

/** A régua do mês: cada Conta no dia do vencimento, na cor da sua faixa; o hoje em preto. */
function ReguaDoMes({ compacta }: { compacta?: boolean }) {
  const diaDeHoje = Number(hoje.slice(8));
  const porDia = new Map<number, Conta[]>();
  for (const conta of contasDoMes) {
    const d = Number(conta.vencimento.slice(8));
    porDia.set(d, [...(porDia.get(d) ?? []), conta]);
  }
  return (
    <figure className="border-2 border-foreground bg-card">
      <figcaption className="cond flex items-center justify-between bg-(--faixa) px-3 py-1 text-[0.95rem] font-bold tracking-[0.08em] text-white uppercase">
        <span>Vencimentos de dezembro</span>
        <span className="text-white/70">Hoje, dia {diaDeHoje}</span>
      </figcaption>
      <div className="grid grid-cols-[repeat(31,minmax(0,1fr))] gap-px px-2 pt-2 pb-1.5">
        {Array.from({ length: 31 }, (_, i) => {
          const dia = i + 1;
          const contas = porDia.get(dia) ?? [];
          return (
            <div key={dia} className="flex flex-col items-center gap-0.5">
              <div className={cn("flex w-full flex-col-reverse gap-px", compacta ? "h-6" : "h-9")}>
                {contas.map((conta) => (
                  <span
                    key={conta.id}
                    title={`${conta.descricao}: ${brl(conta.valor)}`}
                    className={cn("w-full", compacta ? "h-2.5" : "h-4")}
                    style={{ background: corDaConta(conta) }}
                  />
                ))}
              </div>
              <span
                className={cn(
                  "cond w-full text-center text-[0.72rem] font-semibold tabular-nums",
                  dia === diaDeHoje ? "bg-(--faixa) text-white" : "text-muted-foreground",
                  compacta && dia % 5 !== 0 && dia !== 1 && dia !== diaDeHoje && "text-transparent",
                )}
              >
                {dia}
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

function Totais({ className }: { className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-4", className)}>
      <div>
        <dt className="cond text-[0.9rem] font-semibold tracking-[0.05em] text-muted-foreground uppercase">
          A pagar · {aPagar.length}
        </dt>
        <dd className="text-[1.5rem] font-semibold">{brl(totalAPagar)}</dd>
      </div>
      <div>
        <dt className="cond text-[0.9rem] font-semibold tracking-[0.05em] text-muted-foreground uppercase">
          Pagas · {pagas.length}
        </dt>
        <dd className="text-[1.5rem] font-semibold">{brl(totalPago)}</dd>
      </div>
    </dl>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-4">
      <Mes className="justify-between" />
      <ReguaDoMes compacta />
      <Totais />
      <div className="flex flex-col gap-2 border-2 border-(--nota-f) bg-card p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">Internet de novembro</p>
            <p className="text-[0.9rem] text-muted-foreground">
              Venceu em {data(contaAtrasada.vencimento)} · {brl(contaAtrasada.valor)}
            </p>
          </div>
          <SetaDaConta conta={contaAtrasada} />
        </div>
        <Button className="w-full">Marcar como paga</Button>
      </div>
      <section className="flex flex-col">
        <TituloDeSecao>A pagar</TituloDeSecao>
        <ul className="divide-y">
          {aPagar.map((conta) => (
            <Linha key={conta.id} conta={conta} />
          ))}
        </ul>
      </section>
      <section className="flex flex-col">
        <TituloDeSecao>Pagas</TituloDeSecao>
        <ul className="divide-y">
          {pagas.map((conta) => (
            <Linha key={conta.id} conta={conta} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function Linha({ conta }: { conta: Conta }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="cond w-11 shrink-0 text-[1.1rem] font-bold tabular-nums">
        {diaMes(conta.vencimento)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{conta.descricao}</p>
        <p className="truncate text-[0.88rem] text-muted-foreground">
          {conta.detalhe}
          {conta.estimado && conta.situacao !== "paga" && " · valor estimado"}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="font-medium whitespace-nowrap">
          {brl(conta.pagamento?.valor ?? conta.valor)}
        </span>
        <SetaDaConta conta={conta} />
      </div>
    </li>
  );
}

function Desktop() {
  const selecionada = contasDoMes.find((c) => c.id === "energia") as Conta;
  return (
    <div className="mx-auto grid w-full max-w-[80rem] grid-cols-[1fr_21rem] gap-10 px-8 py-8">
      <div className="flex flex-col gap-6">
        <header className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <Titulo>Contas</Titulo>
            <Mes className="-ml-0.5" />
          </div>
          <Totais className="gap-8" />
        </header>
        <ReguaDoMes />
        <section className="flex flex-col">
          <TituloDeSecao
            acao={
              <div className="flex gap-2 pb-1">
                <Button variant="outline" className="h-8">
                  <RepeatIcon data-icon="inline-start" />
                  Recorrências
                </Button>
                <Button className="h-8">
                  <PlusIcon data-icon="inline-start" />
                  Nova Conta
                </Button>
              </div>
            }
          >
            Dezembro e atrasadas
          </TituloDeSecao>
          <table className="w-full text-left">
            <thead className="cond text-[0.85rem] tracking-[0.05em] text-muted-foreground uppercase">
              <tr className="border-b">
                <th className="py-2 pr-4 font-semibold">Vence</th>
                <th className="py-2 pr-4 font-semibold">Conta</th>
                <th className="py-2 pr-4 text-right font-semibold">Valor</th>
                <th className="py-2 font-semibold">Situação</th>
              </tr>
            </thead>
            <tbody>
              {[contaAtrasada, ...aPagar, ...pagas].map((conta) => (
                <tr
                  key={conta.id}
                  aria-selected={conta.id === selecionada.id}
                  className="border-b aria-selected:bg-(--nota-d)/35"
                >
                  <td className="cond py-2.5 pr-4 text-[1.05rem] font-bold">
                    {diaMes(conta.vencimento)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className="font-semibold">{conta.descricao}</span>{" "}
                    <span className="text-muted-foreground">· {conta.detalhe}</span>
                    <span className="block text-[0.85rem] text-muted-foreground">
                      {conta.origem}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-right font-medium whitespace-nowrap">
                    {brl(conta.pagamento?.valor ?? conta.valor)}
                    {conta.estimado && conta.situacao !== "paga" && (
                      <span className="block text-[0.8rem] font-normal text-muted-foreground">
                        estimado
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <SetaDaConta conta={conta} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <aside className="flex flex-col gap-5">
        <figure className="border-2 border-foreground bg-card">
          <figcaption className="cond flex items-center justify-between bg-(--faixa) px-3 py-1.5 text-[1rem] font-bold tracking-[0.08em] text-white uppercase">
            <span>{selecionada.descricao}</span>
            <span className="text-white/70">{selecionada.detalhe}</span>
          </figcaption>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[1.6rem] font-semibold">{brl(selecionada.valor)}</p>
              <SetaDaConta conta={selecionada} />
            </div>
            <p className="text-[0.9rem] text-muted-foreground">
              Vence em {data(selecionada.vencimento)}. {selecionada.origem}.
            </p>
          </div>
          <form className="flex flex-col gap-4 border-t-2 border-foreground p-4">
            <p className="cond text-[1.05rem] font-bold tracking-[0.05em] uppercase">
              Marcar como paga
            </p>
            <FieldGroup className="gap-3">
              <Field>
                <FieldLabel htmlFor="bc-data">Data do pagamento</FieldLabel>
                <Input id="bc-data" defaultValue={data(hoje)} className="h-9" />
              </Field>
              <Field>
                <FieldLabel htmlFor="bc-valor">Valor pago (R$)</FieldLabel>
                <Input
                  id="bc-valor"
                  defaultValue={valor(selecionada.valor)}
                  className="h-9 text-right"
                />
              </Field>
              <Field>
                <FieldLabel>Comprovante</FieldLabel>
                <button
                  type="button"
                  className="flex h-16 items-center justify-center gap-2 border-2 border-dashed border-input text-[0.9rem] text-muted-foreground hover:border-foreground hover:text-foreground"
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
        </figure>
        <p className="text-[0.85rem] text-muted-foreground">
          Gerada pela Recorrência “Energia”, todo dia 3. Editar a Recorrência muda só as próximas
          Contas.
        </p>
      </aside>
    </div>
  );
}

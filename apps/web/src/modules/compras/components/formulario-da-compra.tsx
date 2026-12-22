import type { Casa, Comodo, Compra } from "@gaveta/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "cn";
import { PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { isBemNaoEncontrado } from "@/api/bens";
import { motivoDaRecusa } from "@/api/client";
import { isComodoNaoEncontrado } from "@/api/comodos";
import { isCompraNaoEncontrada } from "@/api/compras";
import { botaoDoCabecalho, CabecalhoDoCelular, rodapeDoCelular } from "@/components/celular";
import { LinkBotao } from "@/components/link-botao";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { centavosDoTexto, reais } from "@/lib/dinheiro";
import { mensagemDaFalha } from "@/lib/falhas";
import { useNoDesktop } from "@/lib/tela";
import { camposDoBem, comodoAusente } from "@/modules/bens/campos-do-bem";
import { comodosQueryOptions } from "@/modules/bens/hooks/use-comodos";
import {
  camposDaCompra,
  camposDaCompraSchema,
  compraEmBranco,
  type FormularioDaCompraAberto,
} from "@/modules/compras/campos-da-compra";
import type { BensNoFormularioProps } from "@/modules/compras/components/bens-no-formulario";
import { CupomDosBens } from "@/modules/compras/components/cupom-dos-bens";
import { useSomaDosBens } from "@/modules/compras/components/soma-dos-bens";
import { TabelaDosBens } from "@/modules/compras/components/tabela-dos-bens";
import { compraQueryOptions, useSalvarCompra } from "@/modules/compras/hooks/use-compras";
import { emParcelas, formasComNome } from "@/modules/compras/pagamento";

const emLista = new Intl.ListFormat("pt-BR");

type CampoDaCompra = "loja" | "data" | "valorTotal" | "parcelas";

/** As formas de pagamento num grupo colado (DESIGN.md, Alternância). */
function FormaDePagamento({ form }: { form: FormularioDaCompraAberto }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm leading-snug font-medium">Forma de pagamento</legend>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-input bg-input has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 lg:grid-cols-4">
        {formasComNome.map(({ forma, nome }) => (
          <label
            key={forma}
            className="flex min-h-10 cursor-pointer items-center justify-center bg-card px-2 text-center text-sm font-medium hover:bg-muted has-checked:bg-accent has-checked:text-accent-foreground pointer-coarse:min-h-touch-target"
          >
            <input
              type="radio"
              value={forma}
              className="sr-only"
              {...form.register("formaDePagamento", {
                // À vista, o campo das parcelas some: o que ele tinha de errado some junto.
                onChange: (event) => {
                  if (event.target.value === "a-vista") form.setValue("parcelas", "1");
                },
              })}
            />
            {nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A soma dos Bens no celular, onde o cupom termina no valor total. */
function SomaNoCupom({ form }: { form: FormularioDaCompraAberto }) {
  const { soma, semValor } = useSomaDosBens(form);
  if (soma === 0) return null;
  return (
    <p className="text-meta text-muted-foreground">
      Soma dos Bens: {reais(soma)}
      {semValor}
    </p>
  );
}

/**
 * Cadastra a Compra com os Bens que vieram nela ou, com `compra`, edita os dois,
 * num formulário só. No desktop, os dados
 * da Compra em cima e os Bens numa tabela; no celular, um cupom: a loja, uma
 * linha por Bem e o total no pé (as variantes A e C do ticket #11).
 */
export function FormularioDaCompra({
  casa,
  comodos,
  compra,
  comodoInicial = null,
  cancelar,
  onSalva,
  onForaDaCasa,
}: {
  casa: Casa;
  comodos: Comodo[];
  /** A Compra editada. Sem ela, o formulário cadastra. */
  compra?: Compra;
  /** O Cômodo com que cada Bem novo começa. */
  comodoInicial?: string | null;
  /** Para onde vai quem desiste. */
  cancelar: LinkProps;
  onSalva: (compra: Compra) => void;
  /** A Compra editada foi excluída por outro caminho enquanto o formulário estava aberto. */
  onForaDaCasa?: () => void;
}) {
  const noDesktop = useNoDesktop();
  const queryClient = useQueryClient();
  const salvar = useSalvarCompra(casa.id, compra?.id);
  const form = useForm({
    resolver: zodResolver(camposDaCompraSchema),
    defaultValues: compra ? camposDaCompra(compra) : compraEmBranco(casa.hoje, comodoInicial),
  });
  /** Os Bens da Compra tirados da lista, que saem da Casa quando ela for salva. */
  const [tirados, setTirados] = useState<{ id: string; nome: string }[]>([]);
  /** O que houve quando outro Membro excluiu um Bem que o formulário ainda mostrava. */
  const [bensAusentes, setBensAusentes] = useState<string | null>(null);
  const { control, register } = form;
  const { errors } = form.formState;
  const { fields, append, remove } = useFieldArray({ control, name: "bens" });
  const [forma, parcelas, total] = useWatch({
    control,
    name: ["formaDePagamento", "parcelas", "valorTotal"],
  });

  /** Tira o Cômodo removido dos Bens que o tinham, e diz em cada um o que houve. */
  const apontarComodosAusentes = async () => {
    const atuais = await queryClient.fetchQuery(comodosQueryOptions(casa.id)).catch(() => comodos);
    form.getValues("bens").forEach(({ comodoId }, i) => {
      if (!comodoId || atuais.some(({ id }) => id === comodoId)) return;
      form.setValue(`bens.${i}.comodoId`, "");
      form.setError(`bens.${i}.comodoId`, { message: comodoAusente });
    });
  };

  /** Tira da lista os Bens que outro Membro excluiu da Compra, e diz quais. */
  const tirarBensAusentes = async (daCompra: Compra) => {
    const atual = await queryClient
      .fetchQuery(compraQueryOptions(casa.id, daCompra.id))
      .catch(() => null);
    const ausentes = form
      .getValues("bens")
      .map(({ bemId, nome }, indice) => ({ bemId, nome, indice }))
      .filter(({ bemId }) => bemId && !atual?.bens.some(({ id }) => id === bemId));
    if (!atual || ausentes.length === 0) {
      return setBensAusentes(mensagemDaFalha("DESCONHECIDO", "salvar a Compra"));
    }
    remove(ausentes.map(({ indice }) => indice));
    if (ausentes.length === fields.length) append(camposDoBem(undefined, comodoInicial));
    const nomes = emLista.format(ausentes.map(({ nome }) => nome));
    setBensAusentes(`Outro Membro excluiu ${nomes} desta Compra. Confira os Bens e salve de novo.`);
  };

  const onSubmit = form.handleSubmit(({ bens, ...dados }) => {
    setBensAusentes(null);
    salvar.mutate(
      {
        ...dados,
        bens: bens.map(({ bemId, ...bem }) => ({ ...bem, id: bemId })),
        bensExcluidos: tirados.map(({ id }) => id),
      },
      {
        onSuccess: onSalva,
        onError: (error) => {
          if (isCompraNaoEncontrada(error)) onForaDaCasa?.();
          if (isComodoNaoEncontrado(error)) void apontarComodosAusentes();
          if (compra && isBemNaoEncontrado(error)) void tirarBensAusentes(compra);
        },
      },
    );
  });
  const recusado = [isCompraNaoEncontrada, isComodoNaoEncontrado, isBemNaoEncontrado].some((foi) =>
    foi(salvar.error),
  );
  const falha =
    salvar.isError && !recusado
      ? mensagemDaFalha(motivoDaRecusa(salvar.error), "salvar a Compra")
      : bensAusentes;

  const acrescentar = () =>
    append(camposDoBem(undefined, comodoInicial), { focusName: `bens.${fields.length}.nome` });
  const tirar = (indice: number) => {
    const { bemId: id, nome } = form.getValues(`bens.${indice}`);
    if (id) setTirados((antes) => [...antes, { id, nome }]);
    remove(indice);
  };
  const bens: BensNoFormularioProps = {
    form,
    linhas: fields,
    comodos,
    onTirar: tirar,
    onProximo: (indice) => {
      if (indice < fields.length - 1) form.setFocus(`bens.${indice + 1}.nome`);
      else if (form.getValues(`bens.${indice}.nome`).trim()) acrescentar();
    },
  };

  const campo = (
    nome: CampoDaCompra,
    rotulo: string,
    {
      descricao,
      className,
      ...props
    }: React.ComponentProps<"input"> & { descricao?: string | null } = {},
  ) => (
    <Field data-invalid={errors[nome] ? true : undefined}>
      <FieldLabel htmlFor={`compra-${nome}`}>{rotulo}</FieldLabel>
      <Input
        id={`compra-${nome}`}
        className={cn("h-10", className)}
        autoComplete="off"
        aria-invalid={errors[nome] ? true : undefined}
        {...props}
        {...register(nome)}
      />
      {descricao && <FieldDescription>{descricao}</FieldDescription>}
      <FieldError errors={[errors[nome]]} />
    </Field>
  );
  const loja = campo("loja", "Loja");
  const data = campo("data", "Data", { type: "date" });
  const campoDasParcelas =
    forma !== "a-vista" &&
    campo("parcelas", "Parcelas", {
      inputMode: "numeric",
      descricao: emParcelas(Number(parcelas), centavosDoTexto(total) ?? 0),
    });
  const outroBem = (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-10 self-start max-lg:w-full"
      onClick={acrescentar}
    >
      <PlusIcon data-icon="inline-start" />
      Outro Bem
    </Button>
  );
  const aviso = tirados.length > 0 && (
    <p role="status" className="text-meta text-muted-foreground">
      Ao salvar, sai da Casa de vez: {emLista.format(tirados.map(({ nome }) => nome))}.
    </p>
  );
  const recusa = falha && (
    <p role="alert" className="text-meta text-destructive">
      {falha}
    </p>
  );
  const botaoDeSalvar = (
    <Button
      type="submit"
      size="lg"
      className="h-10 px-4 max-lg:h-11 max-lg:w-full"
      disabled={salvar.isPending}
    >
      {salvar.isPending ? "Salvando…" : compra ? "Salvar alterações" : "Salvar Compra"}
    </Button>
  );
  const titulo = compra ? "Editar Compra" : "Nova Compra";

  if (noDesktop) {
    return (
      <form
        aria-labelledby="titulo-da-compra"
        className="flex flex-col gap-8 px-10 py-8"
        onSubmit={onSubmit}
        noValidate
      >
        <header className="flex items-start justify-between gap-6">
          <div className="flex flex-col gap-1">
            <h1 id="titulo-da-compra" className="text-display">
              {titulo}
            </h1>
            {!compra && (
              <p className="text-meta text-muted-foreground">
                Os Bens entram junto com a Compra que os trouxe.
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <LinkBotao {...cancelar} variant="ghost" size="lg" className="h-10 px-4">
              Cancelar
            </LinkBotao>
            {botaoDeSalvar}
          </div>
        </header>
        {recusa}
        <div className="grid max-w-5xl grid-cols-4 gap-x-4 gap-y-5">
          <div className="col-span-2">{loja}</div>
          {data}
          {campo("valorTotal", "Valor total (R$)", {
            inputMode: "decimal",
            placeholder: "0,00",
            className: "text-right",
          })}
          <div className="col-span-3">
            <FormaDePagamento form={form} />
          </div>
          {campoDasParcelas}
        </div>
        <section aria-labelledby="titulo-dos-bens" className="flex flex-col gap-3">
          <h2 id="titulo-dos-bens" className="text-title">
            Bens desta Compra
          </h2>
          <TabelaDosBens {...bens} />
          {aviso}
          {outroBem}
        </section>
      </form>
    );
  }

  return (
    <form
      aria-labelledby="titulo-da-compra"
      className="flex flex-col gap-5 px-4 pt-6 pb-24"
      onSubmit={onSubmit}
      noValidate
    >
      <CabecalhoDoCelular>
        <Link {...cancelar} aria-label="Cancelar" className={botaoDoCabecalho}>
          <XIcon />
        </Link>
        <h1 id="titulo-da-compra" className="truncate text-[1rem] font-[650]">
          {titulo}
        </h1>
      </CabecalhoDoCelular>
      <div className="grid grid-cols-[minmax(0,1fr)_9.75rem] gap-3">
        {loja}
        {data}
      </div>
      <div className="flex flex-col gap-3">
        <CupomDosBens {...bens} />
        {aviso}
        {outroBem}
      </div>
      <div className="flex flex-col gap-1.5 border-t-[3px] border-double border-foreground/25 pt-4">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="compra-valorTotal" className="text-title">
            Valor total (R$)
          </label>
          <Input
            id="compra-valorTotal"
            inputMode="decimal"
            placeholder="0,00"
            autoComplete="off"
            className="h-11 w-36 text-right text-[1.1rem] font-[700]"
            aria-invalid={errors.valorTotal ? true : undefined}
            {...register("valorTotal")}
          />
        </div>
        <FieldError className="text-right" errors={[errors.valorTotal]} />
        <SomaNoCupom form={form} />
      </div>
      <FormaDePagamento form={form} />
      {campoDasParcelas}
      {recusa}
      <div className={rodapeDoCelular}>{botaoDeSalvar}</div>
    </form>
  );
}

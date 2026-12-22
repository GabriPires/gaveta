import { z } from "zod";
import { autoriaSchema } from "./autoria.ts";
import { bemSchema, compraDoBemSchema, dadosDoBemSchema } from "./bens.ts";
import { dataSchema } from "./datas.ts";
import { centavosSchema } from "./dinheiro.ts";

/** Os códigos de erro das Compras. */
export const codigosDasCompras = {
  /** Nenhuma Compra desta Casa tem o id: não existe, foi excluída ou é de outra Casa. */
  compraNaoEncontrada: "COMPRA_NAO_ENCONTRADA",
  /** Excluir a Compra apagaria um Bem que a confirmação não listou. */
  bensPorConfirmar: "BENS_POR_CONFIRMAR",
  /** A edição deixaria a Compra sem nenhum Bem. */
  compraSemBem: "COMPRA_SEM_BEM",
} as const;

/** As formas de pagamento de uma Compra, na ordem do enum do banco. */
export const formasDePagamento = ["a-vista", "cartao", "carne-ou-boleto", "financiamento"] as const;

export const formaDePagamentoSchema = z.enum(formasDePagamento, "Escolha a forma de pagamento.");

export type FormaDePagamento = z.infer<typeof formaDePagamentoSchema>;

export const tamanhoDoNomeDaLoja = { max: 120 } as const;

/** Até 35 anos de parcelas mensais. */
export const maximoDeParcelas = 420;

/** O que se informa da Compra, fora os Bens. */
export const dadosDaCompraSchema = z.object({
  loja: z
    .string()
    .trim()
    .min(1, "Informe a loja.")
    .max(tamanhoDoNomeDaLoja.max, `A loja pode ter até ${tamanhoDoNomeDaLoja.max} caracteres.`),
  data: dataSchema,
  /** Em centavos (ADR 0005). Não precisa ser a soma dos Bens: há frete, desconto e o que não é Bem. */
  valorTotal: centavosSchema,
  formaDePagamento: formaDePagamentoSchema,
  /** Em quantas vezes a Compra foi paga: 1 quando não foi parcelada. */
  parcelas: z
    .int("Informe o número de parcelas.")
    .min(1, "Informe o número de parcelas.")
    .max(maximoDeParcelas, `São até ${maximoDeParcelas} parcelas.`),
});

export type DadosDaCompra = z.output<typeof dadosDaCompraSchema>;

/** Uma Compra à vista não tem parcelas. */
export const parcelasConferem = (
  dados: Pick<DadosDaCompra, "formaDePagamento" | "parcelas">,
): boolean => dados.formaDePagamento !== "a-vista" || dados.parcelas === 1;

export const parcelasNaoConferem = {
  path: ["parcelas"],
  message: "Uma Compra à vista não tem parcelas.",
};

export const compraSemBem = "Toda Compra tem pelo menos um Bem.";

/** O corpo de POST /api/casas/:casaId/compras: a Compra e os Bens que vieram nela, de uma vez. */
export const novaCompraSchema = dadosDaCompraSchema
  .extend({ bens: z.array(dadosDoBemSchema).min(1, compraSemBem) })
  .refine(parcelasConferem, parcelasNaoConferem);

export type NovaCompra = z.output<typeof novaCompraSchema>;

/** Um Bem na edição da Compra: com o `id`, um dos Bens dela; sem ele, um Bem que faltou. */
export const bemEditadoSchema = dadosDoBemSchema.extend({ id: z.uuid().optional() });

export type BemEditado = z.output<typeof bemEditadoSchema>;

/**
 * O corpo de PUT /api/casas/:casaId/compras/:compraId. A Compra e os Bens de
 * `bens` ficam como o corpo diz. Um Bem da Compra só é excluído quando está em
 * `bensExcluidos`, e o que o corpo não cita continua como está: quem edita manda
 * só os Bens que mudou, e não desfaz o que outro Membro fez nos outros.
 */
export const edicaoDaCompraSchema = dadosDaCompraSchema
  .extend({
    bens: z.array(bemEditadoSchema),
    bensExcluidos: z.array(z.uuid()).default([]),
  })
  .refine(parcelasConferem, parcelasNaoConferem);

export type EdicaoDaCompra = z.output<typeof edicaoDaCompraSchema>;

/**
 * O corpo de DELETE /api/casas/:casaId/compras/:compraId: os Bens que a
 * confirmação listou, excluídos junto com a Compra.
 */
export const exclusaoDaCompraSchema = z.object({ bensConfirmados: z.array(z.uuid()) });

export type ExclusaoDaCompra = z.output<typeof exclusaoDaCompraSchema>;

/** Os parâmetros das rotas de uma Compra, sob /api/casas/:casaId/compras/:compraId. */
export const paramsDaCompraSchema = z.object({ casaId: z.uuid(), compraId: z.uuid() });

/** O Bem como a Compra dele o mostra. */
export const bemDaCompraSchema = bemSchema.omit({ compra: true });

export type BemDaCompra = z.infer<typeof bemDaCompraSchema>;

/** A aquisição de um ou mais Bens numa loja e numa data, com a autoria. */
export const compraSchema = compraDoBemSchema.extend({
  /** Em centavos. */
  valorTotal: z.int(),
  formaDePagamento: formaDePagamentoSchema,
  parcelas: z.int(),
  /** Pelo nome, em ordem alfabética. Sempre há pelo menos um. */
  bens: z.array(bemDaCompraSchema),
  autoria: autoriaSchema,
});

export type Compra = z.infer<typeof compraSchema>;

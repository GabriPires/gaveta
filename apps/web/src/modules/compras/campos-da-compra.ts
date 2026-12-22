import { type BemDaCompra, type Compra, compraSemBem, dadosDaCompraSchema } from "@gaveta/shared";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { reaisDigitadosSchema, reaisNoCampo } from "@/lib/dinheiro";
import { camposDoBem, camposDoBemSchema } from "@/modules/bens/campos-do-bem";

const { valorTotal, parcelas } = dadosDaCompraSchema.shape;

/** O formulário da Compra: os campos dela e os de cada Bem. */
export const camposDaCompraSchema = dadosDaCompraSchema.extend({
  valorTotal: reaisDigitadosSchema.pipe(z.int("Informe o valor total.").pipe(valorTotal)),
  parcelas: z
    .string()
    .transform((texto) => Number(texto.trim() || Number.NaN))
    .pipe(parcelas),
  bens: z
    // `bemId`, e não `id`: o react-hook-form usa o `id` para a chave de cada linha.
    .array(camposDoBemSchema.extend({ bemId: z.uuid().optional() }))
    .min(1, compraSemBem),
});

export type CamposDaCompra = z.input<typeof camposDaCompraSchema>;
export type CompraPreenchida = z.output<typeof camposDaCompraSchema>;
export type FormularioDaCompraAberto = UseFormReturn<CamposDaCompra, unknown, CompraPreenchida>;

/** Os Bens da Compra nas linhas do formulário. */
export const camposDosBens = (bens: BemDaCompra[]): CamposDaCompra["bens"] =>
  bens.map((bem) => ({ ...camposDoBem(bem), bemId: bem.id }));

/** A Compra nos campos do formulário. */
export function camposDaCompra(compra: Compra): CamposDaCompra {
  return {
    loja: compra.loja,
    data: compra.data,
    valorTotal: reaisNoCampo(compra.valorTotal),
    formaDePagamento: compra.formaDePagamento,
    parcelas: String(compra.parcelas),
    bens: camposDosBens(compra.bens),
  };
}

/** Uma Compra nova: de hoje, à vista e com um Bem por preencher. */
export function compraEmBranco(hoje: string, comodoInicial: string | null): CamposDaCompra {
  return {
    loja: "",
    data: hoje,
    valorTotal: "",
    formaDePagamento: "a-vista",
    parcelas: "1",
    bens: [camposDoBem(undefined, comodoInicial)],
  };
}

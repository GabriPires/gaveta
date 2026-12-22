import { type BemDaCompra, centavosSchema, dadosDoBemSchema } from "@gaveta/shared";
import { z } from "zod";
import { reaisDigitadosSchema, reaisNoCampo } from "@/lib/dinheiro";

/**
 * Os campos de um Bem num formulário são texto: o Cômodo vazio é "Sem Cômodo", e
 * o valor é digitado em reais. O resto da validação é a do contrato.
 */
export const camposDoBemSchema = dadosDoBemSchema.extend({
  comodoId: z
    .string()
    .transform((id) => id || null)
    .pipe(z.uuid().nullable()),
  valor: reaisDigitadosSchema.pipe(centavosSchema.nullable()),
});

/** O Bem nos campos do formulário. Sem ele, os de um Bem novo, já no Cômodo dado. */
export function camposDoBem(bem?: BemDaCompra, comodoInicial: string | null = null) {
  return {
    nome: bem?.nome ?? "",
    marca: bem?.marca ?? "",
    modelo: bem?.modelo ?? "",
    numeroDeSerie: bem?.numeroDeSerie ?? "",
    comodoId: (bem ? bem.comodo?.id : comodoInicial) ?? "",
    valor: bem?.valor == null ? "" : reaisNoCampo(bem.valor),
  };
}

export const comodoAusente = "O Cômodo escolhido não existe mais nesta Casa. Escolha outro.";

/** "Frigel FX-480", ou o que houver dos dois. */
export function marcaEModelo(bem: { marca?: string | null; modelo?: string | null }): string {
  return [bem.marca, bem.modelo].filter(Boolean).join(" ");
}

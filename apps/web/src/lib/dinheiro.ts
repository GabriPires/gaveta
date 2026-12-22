import { z } from "zod";

// O dinheiro como o Gaveta mostra e lê: trafega em centavos inteiros (ADR 0005) e
// aparece em reais.

const formatoDeReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Centavos em reais: 349900 vira "R$ 3.499,00". */
export function reais(centavos: number): string {
  return formatoDeReais.format(centavos / 100);
}

const formatoDoCampo = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Centavos no campo de valor, sem o "R$": 349900 vira "3.499,00". */
export function reaisNoCampo(centavos: number): string {
  return formatoDoCampo.format(centavos / 100);
}

// "3.499,90", "3499,9" e "3499.90" (o ponto com um ou dois dígitos depois é a vírgula de quem
// digitou no teclado de outro idioma). O ponto seguido de três dígitos separa os milhares.
const comMilhares = /^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/;
const semMilhares = /^(\d+)(?:[,.](\d{1,2}))?$/;

/**
 * O valor digitado em reais, em centavos: "1.899,90" vira 189990. O campo vazio
 * vira `null`, e um texto que não é um valor em reais vira `undefined`.
 */
export function centavosDoTexto(texto: string): number | null | undefined {
  const limpo = texto.replace(/R\$|\s/g, "");
  if (limpo === "") return null;
  const partes = comMilhares.exec(limpo) ?? semMilhares.exec(limpo);
  if (!partes) return undefined;
  const [, inteiro = "0", fracao = ""] = partes;
  return Number(inteiro.replaceAll(".", "")) * 100 + Number(fracao.padEnd(2, "0"));
}

/** Um campo de valor num formulário, digitado em reais: vira centavos, ou `null` quando vazio. */
export const reaisDigitadosSchema = z.string().transform((texto, contexto) => {
  const centavos = centavosDoTexto(texto);
  if (centavos !== undefined) return centavos;
  contexto.addIssue({ code: "custom", message: "Informe o valor em reais, como 1.299,90." });
  return z.NEVER;
});

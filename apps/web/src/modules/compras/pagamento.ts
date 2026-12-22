import { type FormaDePagamento, formasDePagamento } from "@gaveta/shared";
import { reais } from "@/lib/dinheiro";

const nomes: Record<FormaDePagamento, string> = {
  "a-vista": "À vista",
  cartao: "Cartão",
  "carne-ou-boleto": "Carnê ou boleto",
  financiamento: "Financiamento",
};

export const nomeDaForma = (forma: FormaDePagamento) => nomes[forma];

/** As formas de pagamento com o nome, na ordem em que a tela as oferece. */
export const formasComNome = formasDePagamento.map((forma) => ({ forma, nome: nomes[forma] }));

/** "10× de R$ 524,89", ou `null` quando a Compra não foi parcelada. */
export function emParcelas(parcelas: number, valorTotal: number): string | null {
  return parcelas > 1 ? `${parcelas}× de ${reais(Math.round(valorTotal / parcelas))}` : null;
}

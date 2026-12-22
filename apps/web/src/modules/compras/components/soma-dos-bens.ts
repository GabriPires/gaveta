import { useWatch } from "react-hook-form";
import { centavosDoTexto, reais } from "@/lib/dinheiro";
import type { FormularioDaCompraAberto } from "@/modules/compras/campos-da-compra";

/**
 * A soma dos Bens enquanto a Compra é preenchida. Ela não precisa bater com o
 * valor total (há frete, desconto e o que não é Bem): a tela só mostra os dois.
 */
export function useSomaDosBens({ control }: FormularioDaCompraAberto) {
  const [bens, valorTotal] = useWatch({ control, name: ["bens", "valorTotal"] });
  const soma = bens.reduce((parcial, bem) => parcial + (centavosDoTexto(bem.valor) ?? 0), 0);
  const total = centavosDoTexto(valorTotal);
  const semValor = bens.filter((bem) => bem.valor.trim() === "").length;
  return {
    soma,
    /** ", de R$ 5.248,90": o valor total, quando não é a soma. */
    doTotal: total && total !== soma ? `, de ${reais(total)}` : "",
    /** " · 1 sem valor", quando falta o valor de algum Bem. */
    semValor: semValor > 0 ? ` · ${semValor} sem valor` : "",
  };
}

import type { DadosDoBem } from "@gaveta/shared";
import type { Bem } from "#/modules/bens/repository/bens-repository.ts";

/**
 * Se os dados informados mudam o Bem. Quem salva uma Compra manda todos os Bens
 * dela, e só os que mudaram ficam com o nome de quem salvou.
 */
export function bemMudou({ comodo, ...bem }: Omit<Bem, "compra">, dados: DadosDoBem): boolean {
  return (
    bem.nome !== dados.nome ||
    bem.marca !== dados.marca ||
    bem.modelo !== dados.modelo ||
    bem.numeroDeSerie !== dados.numeroDeSerie ||
    bem.valor !== dados.valor ||
    (comodo?.id ?? null) !== dados.comodoId
  );
}

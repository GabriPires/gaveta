import { z } from "zod";

/** O maior valor aceito, em centavos: R$ 10.000.000,00, que cabe com folga no `integer` do banco. */
export const maiorValorEmCentavos = 1_000_000_000;

/** Um valor em dinheiro, em centavos inteiros (ADR 0005): é assim que ele trafega e fica guardado. */
export const centavosSchema = z
  .int("Informe o valor em centavos inteiros.")
  .min(0, "O valor não pode ser negativo.")
  .max(maiorValorEmCentavos, "O valor passou do limite de R$ 10.000.000,00.");

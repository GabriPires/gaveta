import { z } from "zod";

/**
 * Quem criou um registro e quando, e quem o alterou por último e quando. Os
 * instantes vão em UTC, e o web os mostra no fuso de quem vê (ADR 0013). O
 * nome é o que a pessoa tinha ao fazer, e continua ali depois que ela sai da
 * Casa ou exclui o acesso (ADR 0014). Na criação, a alteração é a própria criação.
 */
export const autoriaSchema = z.object({
  criadoPor: z.object({ nome: z.string() }),
  criadoEm: z.iso.datetime(),
  alteradoPor: z.object({ nome: z.string() }),
  alteradoEm: z.iso.datetime(),
});

export type Autoria = z.infer<typeof autoriaSchema>;

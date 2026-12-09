import { z } from "zod";

/** O corpo de uma recusa da API: o código, para o web decidir o que mostrar, e a mensagem. */
export const respostaDeErroSchema = z.object({ code: z.string(), message: z.string() });

export type RespostaDeErro = z.infer<typeof respostaDeErroSchema>;

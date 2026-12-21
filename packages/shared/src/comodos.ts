import { z } from "zod";
import { autoriaSchema } from "./autoria.ts";

/** Os códigos de erro dos Cômodos. */
export const codigosDosComodos = {
  /** Nenhum Cômodo desta Casa tem o id: não existe, foi removido ou é de outra Casa. */
  comodoNaoEncontrado: "COMODO_NAO_ENCONTRADO",
  /** A Casa já tem um Cômodo com este nome, sem diferenciar maiúsculas. */
  comodoRepetido: "COMODO_REPETIDO",
} as const;

export const tamanhoDoNomeDoComodo = { max: 60 } as const;

/** O corpo de POST /api/casas/:casaId/comodos e de PUT /api/casas/:casaId/comodos/:comodoId. */
export const nomeDoComodoSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do Cômodo.")
    .max(
      tamanhoDoNomeDoComodo.max,
      `O nome do Cômodo pode ter até ${tamanhoDoNomeDoComodo.max} caracteres.`,
    ),
});

export type NomeDoComodo = z.output<typeof nomeDoComodoSchema>;

/** Os parâmetros das rotas de um Cômodo, sob /api/casas/:casaId/comodos/:comodoId. */
export const paramsDoComodoSchema = z.object({ casaId: z.uuid(), comodoId: z.uuid() });

/** Um lugar da Casa, de uma lista que cada Casa monta, onde um Bem fica, com a autoria. */
export const comodoSchema = z.object({ id: z.uuid(), nome: z.string(), autoria: autoriaSchema });

export type Comodo = z.infer<typeof comodoSchema>;

/** O Cômodo como o Bem o mostra: só o lugar, sem a autoria dele. */
export const comodoDoBemSchema = comodoSchema.pick({ id: true, nome: true });

export type ComodoDoBem = z.infer<typeof comodoDoBemSchema>;

/** A resposta de GET /api/casas/:casaId/comodos: em ordem alfabética. */
export const respostaComodosSchema = z.object({ comodos: z.array(comodoSchema) });

export type RespostaComodos = z.infer<typeof respostaComodosSchema>;

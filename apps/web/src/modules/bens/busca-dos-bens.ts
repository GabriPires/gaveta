import { semComodo } from "@gaveta/shared";
import { z } from "zod";

/** A gaveta de todos os Bens da Casa, no endereço (`?comodo=todos`). */
export const todosOsBens = "todos";

/** O que o endereço da tela dos Bens diz: a gaveta aberta, o Bem aberto e o formulário. */
export const buscaDosBensSchema = z.object({
  /**
   * A gaveta aberta: um Cômodo, `nenhum` (os Bens sem Cômodo) ou `todos`. No
   * celular, sem ela, a tela mostra os Cômodos.
   */
  comodo: z
    .union([z.uuid(), z.literal(semComodo), z.literal(todosOsBens)])
    .optional()
    .catch(undefined),
  /** O Bem aberto. */
  bem: z.uuid().optional().catch(undefined),
  /** O formulário de cadastrar aberto. */
  novo: z.boolean().optional().catch(undefined),
  /** O formulário de editar o Bem aberto. */
  editar: z.boolean().optional().catch(undefined),
});

export type BuscaDosBens = z.infer<typeof buscaDosBensSchema>;

/** Quantos Bens uma gaveta guarda: "1 Bem", "3 Bens". */
export const quantosBens = (n: number) => (n === 1 ? "1 Bem" : `${n} Bens`);

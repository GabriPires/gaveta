import { z } from "zod";
import { autoriaSchema } from "./autoria.ts";
import { comodoDoBemSchema } from "./comodos.ts";
import { centavosSchema } from "./dinheiro.ts";

/** Os códigos de erro dos Bens. */
export const codigosDosBens = {
  /** Nenhum Bem desta Casa tem o id: não existe, foi excluído ou é de outra Casa. */
  bemNaoEncontrado: "BEM_NAO_ENCONTRADO",
  /** O Bem é o único da Compra dele, e não existe Compra sem Bem: quem sai é a Compra. */
  ultimoBemDaCompra: "ULTIMO_BEM_DA_COMPRA",
} as const;

export const tamanhoDoNomeDoBem = { max: 120 } as const;

/** O tamanho da marca, do modelo e do número de série. */
export const tamanhoDaIdentificacaoDoBem = { max: 80 } as const;

/** Um texto que o Membro pode deixar em branco: sem nada além de espaços, ele vira `null`. */
function textoOpcional(campo: string) {
  const { max } = tamanhoDaIdentificacaoDoBem;
  return z
    .string()
    .trim()
    .max(max, `${campo} pode ter até ${max} caracteres.`)
    .nullish()
    .transform((texto) => texto || null);
}

/**
 * O corpo de POST /api/casas/:casaId/bens, que cadastra um Bem sem Compra, e de
 * PUT /api/casas/:casaId/bens/:bemId. Só o nome é obrigatório; o que falta vira
 * `null`, e na edição o Bem fica exatamente como o corpo diz, na mesma Compra.
 */
export const dadosDoBemSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do Bem.")
    .max(
      tamanhoDoNomeDoBem.max,
      `O nome do Bem pode ter até ${tamanhoDoNomeDoBem.max} caracteres.`,
    ),
  marca: textoOpcional("A marca"),
  modelo: textoOpcional("O modelo"),
  numeroDeSerie: textoOpcional("O número de série"),
  /** Um Cômodo desta Casa. */
  comodoId: z
    .uuid()
    .nullish()
    .transform((id) => id ?? null),
  /** Em centavos (ADR 0005). */
  valor: centavosSchema.nullish().transform((valor) => valor ?? null),
});

export type DadosDoBem = z.output<typeof dadosDoBemSchema>;

/** Os parâmetros das rotas de um Bem, sob /api/casas/:casaId/bens/:bemId. */
export const paramsDoBemSchema = z.object({ casaId: z.uuid(), bemId: z.uuid() });

/** O filtro dos Bens sem Cômodo, na query de GET /api/casas/:casaId/bens. */
export const semComodo = "nenhum";

/** A query de GET /api/casas/:casaId/bens. */
export const filtroDosBensSchema = z.object({
  /** O id de um Cômodo, ou `nenhum` para os Bens sem Cômodo. Sem ele, todos os Bens. */
  comodo: z.union([z.uuid(), z.literal(semComodo)]).optional(),
});

export type FiltroDosBens = z.infer<typeof filtroDosBensSchema>;

/** A Compra como o Bem a mostra: a loja e a data. */
export const compraDoBemSchema = z.object({
  id: z.uuid(),
  loja: z.string(),
  /** Uma data do calendário (AAAA-MM-DD). */
  data: z.iso.date(),
});

export type CompraDoBem = z.infer<typeof compraDoBemSchema>;

/** Um objeto durável da Casa, com a autoria. */
export const bemSchema = z.object({
  id: z.uuid(),
  nome: z.string(),
  marca: z.string().nullable(),
  modelo: z.string().nullable(),
  numeroDeSerie: z.string().nullable(),
  comodo: comodoDoBemSchema.nullable(),
  /** Em centavos. */
  valor: z.int().nullable(),
  /** `null` no Bem sem Compra: um presente, ou algo que veio com o imóvel. */
  compra: compraDoBemSchema.nullable(),
  autoria: autoriaSchema,
});

export type Bem = z.infer<typeof bemSchema>;

/** O que se informa de um Bem, como ele está guardado. */
type BemGuardado = Pick<Bem, "nome" | "marca" | "modelo" | "numeroDeSerie" | "comodo" | "valor">;

/**
 * Se os dados informados mudam o Bem. Quem edita uma Compra manda só os Bens que
 * mudou, e só eles ficam com o nome de quem editou.
 */
export function bemMudou(bem: BemGuardado, dados: DadosDoBem): boolean {
  return (
    bem.nome !== dados.nome ||
    bem.marca !== dados.marca ||
    bem.modelo !== dados.modelo ||
    bem.numeroDeSerie !== dados.numeroDeSerie ||
    bem.valor !== dados.valor ||
    (bem.comodo?.id ?? null) !== dados.comodoId
  );
}

/** A resposta de GET /api/casas/:casaId/bens: pelo nome, em ordem alfabética. */
export const respostaBensSchema = z.object({ bens: z.array(bemSchema) });

export type RespostaBens = z.infer<typeof respostaBensSchema>;

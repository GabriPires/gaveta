import { z } from "zod";

/** Os papéis, na ordem do enum do banco. */
export const papeis = ["administrador", "membro"] as const;

export const papelSchema = z.enum(papeis);

/** O papel de um Membro na Casa: o Administrador também convida, remove, renomeia e exclui. */
export type Papel = z.infer<typeof papelSchema>;

/** Os códigos de erro das Casas. */
export const codigosDasCasas = {
  /** A Casa não existe, ou quem pede não é Membro dela: a resposta é a mesma (ADR 0007). */
  casaNaoEncontrada: "CASA_NAO_ENCONTRADA",
  /** O Membro pediu o que só o Administrador faz, como convidar. */
  soAdministrador: "SO_ADMINISTRADOR",
  /** O nome digitado para excluir a Casa não é o dela. */
  nomeNaoConfere: "NOME_NAO_CONFERE",
} as const;

export const tamanhoDoNomeDaCasa = { max: 80 } as const;

/** Os parâmetros das rotas de uma Casa, sob /api/casas/:casaId. */
export const paramsDaCasaSchema = z.object({ casaId: z.uuid() });

/** O corpo de POST /api/casas. */
export const novaCasaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome da Casa.")
    .max(
      tamanhoDoNomeDaCasa.max,
      `O nome da Casa pode ter até ${tamanhoDoNomeDaCasa.max} caracteres.`,
    ),
});

export type NovaCasa = z.output<typeof novaCasaSchema>;

/**
 * Se o texto é um fuso que o Intl e o Temporal conhecem pelo nome IANA. Um
 * deslocamento fixo, como "-03:00", não vale: ele não acompanha as mudanças de
 * horário do lugar.
 */
function isFusoIana(fuso: string): boolean {
  if (/^[+-]/.test(fuso)) return false;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: fuso });
    return true;
  } catch {
    return false;
  }
}

/** Um fuso horário, como America/Sao_Paulo (ADR 0013). */
export const fusoSchema = z.string().refine(isFusoIana, "Escolha um fuso horário da lista.");

/** O corpo de PUT /api/casas/:casaId: o nome e o fuso com que a Casa fica. */
export const dadosDaCasaSchema = novaCasaSchema.extend({ fuso: fusoSchema });

export type DadosDaCasa = z.output<typeof dadosDaCasaSchema>;

/** O corpo de DELETE /api/casas/:casaId: o nome da Casa, digitado para confirmar. */
export const exclusaoDaCasaSchema = z.object({ nome: z.string().trim() });

export type ExclusaoDaCasa = z.output<typeof exclusaoDaCasaSchema>;

/** Uma Casa na lista das Casas do Usuário. */
export const casaDaListaSchema = z.object({
  id: z.uuid(),
  nome: z.string(),
  papel: papelSchema,
});

export type CasaDaLista = z.infer<typeof casaDaListaSchema>;

/** A resposta de GET /api/casas. */
export const respostaCasasSchema = z.object({
  /** Em ordem alfabética. */
  casas: z.array(casaDaListaSchema),
  /** A última Casa que o Usuário usou, onde o Gaveta abre. */
  ultimaCasaId: z.uuid().nullable(),
});

export type RespostaCasas = z.infer<typeof respostaCasasSchema>;

/** Uma Casa vista por um Membro dela: GET /api/casas/:casaId, e a resposta de POST /api/casas. */
export const casaSchema = z.object({
  id: z.uuid(),
  nome: z.string(),
  /** Um identificador IANA, como America/Sao_Paulo. */
  fuso: z.string(),
  papel: papelSchema,
  /** O "hoje" da Casa, no fuso dela (ADR 0013), como data do calendário (AAAA-MM-DD). */
  hoje: z.iso.date(),
});

export type Casa = z.infer<typeof casaSchema>;

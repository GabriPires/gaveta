import { z } from "zod";
import { papelSchema } from "./casas.ts";

/** Os códigos de erro dos Membros. */
export const codigosDosMembros = {
  /** Nenhum Membro desta Casa tem o id: não existe, já saiu ou é de outra Casa. */
  membroNaoEncontrado: "MEMBRO_NAO_ENCONTRADO",
  /**
   * O pedido deixaria a Casa sem Administrador. Antes, é preciso promover outro
   * Membro; quem está sozinho na Casa a exclui, em vez de sair.
   */
  ultimoAdministrador: "ULTIMO_ADMINISTRADOR",
} as const;

/**
 * O que a saída de um Membro faria com a Casa, que nunca fica sem
 * Administrador: `livre` quando fica outro; `ultimo-administrador` quando ele
 * precisa promover alguém antes; `sozinho` quando não há outro Membro, e só
 * excluir a Casa a encerra.
 */
export const situacoesDaSaida = ["livre", "ultimo-administrador", "sozinho"] as const;

export type SituacaoDaSaida = (typeof situacoesDaSaida)[number];

/** Um Usuário que participa da Casa, com o papel dele nela. */
export const membroSchema = z.object({
  usuarioId: z.string(),
  nome: z.string(),
  email: z.string(),
  papel: papelSchema,
});

export type Membro = z.infer<typeof membroSchema>;

/** A resposta de GET /api/casas/:casaId/membros: os Administradores primeiro, cada grupo pelo nome. */
export const respostaMembrosSchema = z.object({ membros: z.array(membroSchema) });

export type RespostaMembros = z.infer<typeof respostaMembrosSchema>;

/** Os parâmetros das rotas de um Membro, sob /api/casas/:casaId/membros/:usuarioId. */
export const paramsDoMembroSchema = z.object({ casaId: z.uuid(), usuarioId: z.string().min(1) });

/** O corpo de PUT /api/casas/:casaId/membros/:usuarioId/papel: promover ou rebaixar. */
export const novoPapelSchema = z.object({ papel: papelSchema });

export type NovoPapel = z.output<typeof novoPapelSchema>;

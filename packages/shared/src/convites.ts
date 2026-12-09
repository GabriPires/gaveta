import { z } from "zod";
import { nomeSchema, senhaNovaSchema } from "./acesso.ts";

/** Quantos dias o link de um Convite vale, contados do envio. */
export const diasDeValidadeDoConvite = 7;

/** Os códigos de erro dos Convites. */
export const codigosDosConvites = {
  /** O e-mail já tem um Convite aberto nesta Casa: reenvie esse. */
  conviteAberto: "CONVITE_ABERTO",
  /** O e-mail já é de um Membro desta Casa. */
  jaEMembro: "JA_E_MEMBRO",
  /**
   * Nenhum Convite tem este token, ou nenhum Convite aberto desta Casa tem este
   * id. O token de um Convite reenviado cai aqui: o link anterior deixa de valer.
   */
  conviteNaoEncontrado: "CONVITE_NAO_ENCONTRADO",
  conviteExpirado: "CONVITE_EXPIRADO",
  conviteCancelado: "CONVITE_CANCELADO",
  conviteAceito: "CONVITE_ACEITO",
  /** Quem tenta aceitar entrou com um e-mail que não é o do Convite. */
  conviteDeOutroEmail: "CONVITE_DE_OUTRO_EMAIL",
} as const;

/**
 * A situação de um Convite. O pendente espera resposta; o expirado passou dos
 * 7 dias sem resposta, e o Administrador pode reenviá-lo.
 */
export const situacoesDoConvite = ["pendente", "expirado", "cancelado", "aceito"] as const;

export const situacaoDoConviteSchema = z.enum(situacoesDoConvite);

export type SituacaoDoConvite = z.infer<typeof situacaoDoConviteSchema>;

/** O corpo de POST /api/casas/:casaId/convites. */
export const novoConviteSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail de quem você quer convidar.")
    .pipe(z.email("Informe um e-mail válido.")),
});

export type NovoConvite = z.output<typeof novoConviteSchema>;

/** Os parâmetros das rotas de um Convite da Casa, sob /api/casas/:casaId/convites/:conviteId. */
export const paramsDoConviteSchema = z.object({ casaId: z.uuid(), conviteId: z.uuid() });

/** Um Convite aberto (nem aceito, nem cancelado), na lista do Administrador. */
export const conviteSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  /** O instante do último envio, em UTC. */
  enviadoEm: z.iso.datetime(),
  /** Até quando o link vale, em UTC. */
  expiraEm: z.iso.datetime(),
  situacao: z.enum(["pendente", "expirado"]),
});

export type Convite = z.infer<typeof conviteSchema>;

/** A resposta de GET /api/casas/:casaId/convites: do envio mais recente ao mais antigo. */
export const respostaConvitesSchema = z.object({ convites: z.array(conviteSchema) });

export type RespostaConvites = z.infer<typeof respostaConvitesSchema>;

/** Os parâmetros das rotas do link do Convite, sob /api/convites/:token. */
export const paramsDoLinkSchema = z.object({ token: z.string().min(1) });

/** O Convite visto por quem tem o link: GET /api/convites/:token. */
export const conviteDoLinkSchema = z.object({
  casa: z.object({ nome: z.string() }),
  convidadoPor: z.object({ nome: z.string() }),
  /** O e-mail convidado: quem aceita entra ou se cadastra com ele. */
  email: z.string(),
  situacao: situacaoDoConviteSchema,
  expiraEm: z.iso.datetime(),
  /** Já existe um acesso com este e-mail: a pessoa entra, em vez de criar um. */
  temAcesso: z.boolean(),
});

export type ConviteDoLink = z.infer<typeof conviteDoLinkSchema>;

/** A resposta de POST /api/convites/:token/aceite: a Casa em que a pessoa agora é Membro. */
export const respostaAceiteSchema = z.object({ casaId: z.uuid() });

export type RespostaAceite = z.infer<typeof respostaAceiteSchema>;

/** O formulário de quem cria o acesso pelo link: o e-mail é o do Convite. */
export const cadastroPeloConviteSchema = z.object({ nome: nomeSchema, senha: senhaNovaSchema });

export type CadastroPeloConvite = z.output<typeof cadastroPeloConviteSchema>;

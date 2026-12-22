import type { Assinante, Autor } from "#/autoria/autoria.ts";

export interface Convite {
  /** Um UUID. */
  id: string;
  casaId: string;
  /** Em minúsculas, como o Gaveta compara (`normalizarEmail`). */
  email: string;
  /** O Administrador que mandou o link que vale agora, com o nome que tinha ao mandar (ADR 0014). */
  convidadoPor: Autor;
  /** O instante do último envio. */
  enviadoEm: Temporal.Instant;
  /** Até quando o link do último envio vale. */
  expiraEm: Temporal.Instant;
  aceitoEm: Temporal.Instant | null;
  canceladoEm: Temporal.Instant | null;
}

/** O Convite achado pelo link, com o que a tela de aceite mostra. */
export interface ConviteDoLink extends Convite {
  nomeDaCasa: string;
  /** Já existe um Usuário com o e-mail do Convite. */
  temAcesso: boolean;
}

/** Um envio do link: o primeiro, ao convidar, ou um reenvio. */
export interface EnvioDoConvite {
  /** O SHA-256 do token do link. O token mesmo só vai no e-mail, e nunca para o banco. */
  tokenHash: string;
  convidadoPor: Assinante;
  enviadoEm: Temporal.Instant;
  expiraEm: Temporal.Instant;
}

/**
 * A porta dos Convites. Os e-mails chegam já normalizados. O que o
 * Administrador faz nasce preso a uma Casa, por `forCasa` (ADR 0007); achar
 * pelo link e a regra de entrada atravessam Casas, porque quem tem o token
 * ainda não é Membro de nenhuma.
 */
export interface ConvitesRepository {
  forCasa(casaId: string): ConvitesDaCasaRepository;
  /** O Convite do token, de qualquer Casa e em qualquer situação: quem tem o link é o convidado. */
  porToken(tokenHash: string): Promise<ConviteDoLink | null>;
  /** Se o e-mail tem, em alguma Casa, um Convite nem aceito, nem cancelado, nem expirado em `agora`. */
  temPendente(email: string, agora: Temporal.Instant): Promise<boolean>;
}

/** Por que um Convite não foi criado: o e-mail já tem um aberto na Casa, ou já é de um Membro dela. */
export type RecusaAoConvidar = "convite-aberto" | "ja-e-membro";

/** Os Convites de uma Casa, presos a ela. */
export interface ConvitesDaCasaRepository {
  /**
   * Cria o Convite. Recusa o e-mail de um Usuário que já é Membro desta Casa,
   * e o que já tem um Convite aberto (nem aceito, nem cancelado) nela.
   */
  criar(email: string, envio: EnvioDoConvite): Promise<Convite | RecusaAoConvidar>;
  /** Os Convites nem aceitos nem cancelados, expirados ou não, do envio mais recente ao mais antigo. */
  abertos(): Promise<Convite[]>;
  /**
   * Troca o token e o prazo de um Convite aberto: o link anterior deixa de
   * valer. `null` quando nenhum Convite aberto desta Casa tem esse id.
   */
  reenviar(conviteId: string, envio: EnvioDoConvite): Promise<Convite | null>;
  /** `false` quando nenhum Convite aberto desta Casa tem esse id. */
  cancelar(conviteId: string, canceladoEm: Temporal.Instant): Promise<boolean>;
  /**
   * Aceita o Convite do token: o Usuário vira Membro da Casa (quem já era
   * continua com o papel que tinha), e o Convite fica aceito. Devolve `false`,
   * sem mudar nada, quando o token não é de um Convite desta Casa ainda
   * pendente em `aceitoEm`.
   */
  aceitar(tokenHash: string, usuarioId: string, aceitoEm: Temporal.Instant): Promise<boolean>;
}

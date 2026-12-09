import { diasDeValidadeDoConvite, type SituacaoDoConvite } from "@gaveta/shared";
import { normalizarEmail } from "#/modules/acesso/normalizar-email.ts";
import type { Convite } from "#/modules/casas/repository/convites-repository.ts";

/** Até quando vale o link enviado em `enviadoEm`: 7 dias depois. */
export function prazoDoConvite(enviadoEm: Temporal.Instant): Temporal.Instant {
  return enviadoEm.add({ hours: diasDeValidadeDoConvite * 24 });
}

/** A situação do Convite em `agora`: no instante do prazo, ele já expirou. */
export function situacaoDoConvite(
  convite: Pick<Convite, "aceitoEm" | "canceladoEm" | "expiraEm">,
  agora: Temporal.Instant,
): SituacaoDoConvite {
  if (convite.aceitoEm) return "aceito";
  if (convite.canceladoEm) return "cancelado";
  if (Temporal.Instant.compare(agora, convite.expiraEm) >= 0) return "expirado";
  return "pendente";
}

/** Por que um Convite não pode ser usado agora por um e-mail. */
export type ImpedimentoDoConvite = Exclude<SituacaoDoConvite, "pendente"> | "de-outro-email";

/**
 * O que impede o e-mail de usar o Convite em `agora` (para se cadastrar por ele
 * ou aceitá-lo), ou `null` quando ele pode: o Convite está pendente e é dele.
 */
export function impedimentoDoConvite(
  convite: Pick<Convite, "email" | "aceitoEm" | "canceladoEm" | "expiraEm">,
  email: string,
  agora: Temporal.Instant,
): ImpedimentoDoConvite | null {
  const situacao = situacaoDoConvite(convite, agora);
  if (situacao !== "pendente") return situacao;
  return convite.email === normalizarEmail(email) ? null : "de-outro-email";
}

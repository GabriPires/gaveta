import { diasDeValidadeDoConvite, type SituacaoDoConvite } from "@gaveta/shared";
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

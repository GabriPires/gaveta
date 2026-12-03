/**
 * O "hoje" das regras (ADR 0013): a data do calendário de um instante, no fuso
 * horário informado (um identificador IANA, como o da Casa). Toda conversão de
 * instante para data passa por aqui.
 */
export function hojeNoFuso(instante: Temporal.Instant, fuso: string): Temporal.PlainDate {
  return instante.toZonedDateTimeISO(fuso).toPlainDate();
}

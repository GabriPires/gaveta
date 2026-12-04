import { hojeNoFuso } from "#/tempo/hoje-no-fuso.ts";
import type { Relogio } from "#/tempo/relogio.ts";

/**
 * O "hoje" de uma Casa (ADR 0013): o dia do calendário em que o Relógio está,
 * no fuso da Casa. Toda regra que depende de "hoje" (Conta atrasada, Garantia
 * acabando, a hora do Lembrete) pergunta aqui, e nunca ao fuso do servidor.
 */
export function hojeDaCasa(relogio: Relogio, casa: { fuso: string }): Temporal.PlainDate {
  return hojeNoFuso(relogio.agora(), casa.fuso);
}

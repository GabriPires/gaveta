import type { Relogio } from "#/tempo/relogio.ts";

export interface RelogioFixo extends Relogio {
  ajustar(instante: Temporal.Instant | string): void;
  /** Aceita horas ou unidades menores: um dia tem 24 horas para o instante. */
  avancar(duracao: Temporal.DurationLike): void;
}

/** O adaptador de teste do Relógio: parado no instante dado até ser ajustado. */
export function createRelogioFixo(inicio: Temporal.Instant | string): RelogioFixo {
  let atual = Temporal.Instant.from(inicio);
  return {
    agora: () => atual,
    ajustar: (instante) => {
      atual = Temporal.Instant.from(instante);
    },
    avancar: (duracao) => {
      atual = atual.add(duracao);
    },
  };
}

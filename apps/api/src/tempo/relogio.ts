/** A porta do instante atual. Ninguém na API lê a hora de outro jeito. */
export interface Relogio {
  agora(): Temporal.Instant;
}

export const relogioDoSistema: Relogio = {
  agora: () => Temporal.Now.instant(),
};

import type { Assinante } from "#/autoria/autoria.ts";
import type {
  Comodo,
  ComodosRepository,
  RecusaDoNome,
} from "#/modules/casas/repository/comodos-repository.ts";
import type { Relogio } from "#/tempo/relogio.ts";

export interface CriarComodoDeps {
  comodos: ComodosRepository;
  relogio: Relogio;
}

export function makeCriarComodo({ comodos, relogio }: CriarComodoDeps) {
  /** Cria o Cômodo na Casa, agora, por quem pede. Recusa o nome que a Casa já tem. */
  return ({
    casaId,
    autor,
    nome,
  }: {
    casaId: string;
    autor: Assinante;
    nome: string;
  }): Promise<Comodo | RecusaDoNome> =>
    comodos.forCasa(casaId).criar(nome, { por: autor, em: relogio.agora() });
}

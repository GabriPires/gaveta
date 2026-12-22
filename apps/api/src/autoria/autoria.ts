import type { Autoria as AutoriaDoContrato } from "@gaveta/shared";

/** O Usuário que criou ou alterou um registro, com o nome que tinha ao fazer. */
export interface Autor {
  /** `null` depois que o Usuário exclui o acesso: o nome continua (ADR 0014). */
  id: string | null;
  nome: string;
}

/** O Usuário da sessão que cria ou altera um registro, com o nome que tem agora. */
export interface Assinante {
  id: string;
  nome: string;
}

/** Quem faz e quando: a criação de um registro ou uma alteração dele. */
export interface Assinatura {
  por: Assinante;
  em: Temporal.Instant;
}

/** Quem criou o registro e quando, e quem o alterou por último e quando. */
export interface Autoria {
  criadoPor: Autor;
  criadoEm: Temporal.Instant;
  alteradoPor: Autor;
  alteradoEm: Temporal.Instant;
}

/** A autoria de um registro recém-criado: quem cria é também quem alterou por último. */
export function autoriaDaCriacao({ por, em }: Assinatura): Autoria {
  return { criadoPor: { ...por }, criadoEm: em, alteradoPor: { ...por }, alteradoEm: em };
}

/** A autoria de um registro alterado: quem criou fica, e quem alterou por último muda. */
export function autoriaDaAlteracao(autoria: Autoria, { por, em }: Assinatura): Autoria {
  return { ...autoria, alteradoPor: { ...por }, alteradoEm: em };
}

/** A autoria como a API responde: os nomes e os instantes em UTC. */
export function autoriaParaResposta(autoria: Autoria): AutoriaDoContrato {
  return {
    criadoPor: { nome: autoria.criadoPor.nome },
    criadoEm: autoria.criadoEm.toString(),
    alteradoPor: { nome: autoria.alteradoPor.nome },
    alteradoEm: autoria.alteradoEm.toString(),
  };
}

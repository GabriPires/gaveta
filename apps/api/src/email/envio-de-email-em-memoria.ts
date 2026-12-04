import type { Email, EnvioDeEmail } from "#/email/envio-de-email.ts";

export interface EnvioDeEmailEmMemoria extends EnvioDeEmail {
  /** Os e-mails enviados, do mais antigo ao mais novo. */
  readonly enviados: readonly Email[];
}

/** O adaptador de teste do Envio de e-mail: guarda as mensagens em vez de enviá-las. */
export function createEnvioDeEmailEmMemoria(): EnvioDeEmailEmMemoria {
  const enviados: Email[] = [];
  return {
    enviados,
    enviar: async (email) => {
      enviados.push(email);
    },
  };
}

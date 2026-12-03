export interface Email {
  para: string;
  assunto: string;
  texto: string;
}

/** A porta do Envio de e-mail. Ninguém na API manda e-mail de outro jeito. */
export interface EnvioDeEmail {
  enviar(email: Email): Promise<void>;
}

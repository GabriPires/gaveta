import nodemailer from "nodemailer";
import type { EnvioDeEmail } from "#/email/envio-de-email.ts";

/**
 * Envia por SMTP: o Mailpit no desenvolvimento e o Gmail na instância de uso
 * (ADR 0004). A URL traz o servidor e, se houver, o usuário e a senha.
 */
export function createEnvioDeEmailSmtp({
  url,
  remetente,
}: {
  url: string;
  remetente: string;
}): EnvioDeEmail {
  const transport = nodemailer.createTransport(url);
  return {
    enviar: async ({ para, assunto, texto }) => {
      await transport.sendMail({ from: remetente, to: para, subject: assunto, text: texto });
    },
  };
}

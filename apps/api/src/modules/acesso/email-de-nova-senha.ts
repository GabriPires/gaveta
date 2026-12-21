import { validadeDoLinkDeNovaSenha } from "@gaveta/shared";
import type { Email } from "#/email/envio-de-email.ts";

/** O e-mail de "Esqueci a senha", com o link que leva à tela de criar uma nova. */
export function emailDeNovaSenha({
  para,
  nome,
  link,
}: {
  para: string;
  nome: string;
  link: string;
}): Email {
  return {
    para,
    assunto: "Crie uma nova senha no Gaveta",
    texto: [
      `Olá, ${nome}.`,
      "",
      "Para criar uma nova senha no Gaveta, abra o link abaixo:",
      "",
      link,
      "",
      `O link vale por ${validadeDoLinkDeNovaSenha.texto} e funciona uma vez só. Ao criar a nova senha, o Gaveta sai de todos os aparelhos em que você estava conectado.`,
      "",
      "Se não foi você que pediu, ignore este e-mail: a sua senha continua a mesma.",
    ].join("\n"),
  };
}

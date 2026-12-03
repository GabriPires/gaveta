import type { Email } from "#/email/envio-de-email.ts";

/** O e-mail com o link que confirma o endereço de quem acabou de se cadastrar. */
export function emailDeConfirmacao({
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
    assunto: "Confirme o seu e-mail no Gaveta",
    texto: [
      `Olá, ${nome}.`,
      "",
      "Para terminar de criar o seu acesso ao Gaveta, confirme o seu e-mail abrindo o link abaixo:",
      "",
      link,
      "",
      "O link vale por 24 horas. Se ele vencer, entre com o seu e-mail e a sua senha, e o Gaveta manda um novo.",
      "",
      "Se não foi você que se cadastrou, ignore este e-mail.",
    ].join("\n"),
  };
}

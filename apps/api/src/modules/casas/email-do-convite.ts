import { diasDeValidadeDoConvite } from "@gaveta/shared";
import type { Email } from "#/email/envio-de-email.ts";

/** Onde o link do Convite abre: a tela do web que mostra o Convite e o aceita. */
export function linkDoConvite(baseUrl: string, token: string): string {
  return `${baseUrl}/convite?token=${encodeURIComponent(token)}`;
}

/** O e-mail com o link do Convite, no primeiro envio e em cada reenvio. */
export function emailDoConvite({
  para,
  nomeDaCasa,
  nomeDeQuemConvidou,
  link,
}: {
  para: string;
  nomeDaCasa: string;
  nomeDeQuemConvidou: string;
  link: string;
}): Email {
  return {
    para,
    assunto: `Convite para “${nomeDaCasa}” no Gaveta`,
    texto: [
      "Olá.",
      "",
      `${nomeDeQuemConvidou} convidou você para participar da Casa “${nomeDaCasa}” no Gaveta, onde quem mora junto reúne as notas fiscais, as garantias e as contas da casa.`,
      "",
      "Para aceitar, abra o link abaixo:",
      "",
      link,
      "",
      `O Convite vale por ${diasDeValidadeDoConvite} dias. Se você ainda não tem acesso ao Gaveta, crie o seu pelo link, com este e-mail.`,
      "",
      "Se não esperava este Convite, ignore este e-mail.",
    ].join("\n"),
  };
}

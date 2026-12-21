// PROTÓTIPO (ticket #6): dados fictícios e as telas que cada variante mostra. Sai do código
// quando as variantes forem escolhidas; fica só no histórico da branch.

import { hojeDeQuemVe } from "@/lib/datas";

export const ana = { nome: "Ana Teste", email: "ana@exemplo.com" };
export const casa = { nome: "Casa da Praia", hoje: hojeDeQuemVe() };

export const telasDaRecuperacao = [
  { key: "entrar", name: "Entrar (o caminho)" },
  { key: "pedir", name: "Pedir o link" },
  { key: "enviado", name: "Link enviado" },
  { key: "nova-senha", name: "Nova senha, pelo link" },
  { key: "criada", name: "Senha criada" },
  { key: "invalido", name: "Link que não vale mais" },
] as const;

export type TelaDaRecuperacao = (typeof telasDaRecuperacao)[number]["key"];

export const telasDaTroca = [
  { key: "entrada", name: "Onde fica" },
  { key: "formulario", name: "Formulário" },
  { key: "senha-errada", name: "Senha atual errada" },
  { key: "trocada", name: "Senha trocada" },
] as const;

export type TelaDaTroca = (typeof telasDaTroca)[number]["key"];

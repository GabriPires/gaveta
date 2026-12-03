// PROTÓTIPO (ticket #5): os estados das telas de acesso mostrados em cada variante.
export const telas = [
  { key: "entrar", name: "Entrar" },
  { key: "cadastro", name: "Cadastro" },
  { key: "convite", name: "Só por convite" },
  { key: "enviado", name: "Link enviado" },
  { key: "confirmado", name: "Confirmado" },
  { key: "invalido", name: "Link inválido" },
] as const;

export type Tela = (typeof telas)[number]["key"];

export const exemplo = { nome: "Ana Teste", email: "ana@exemplo.com", hoje: "03 DEZ 2026" };

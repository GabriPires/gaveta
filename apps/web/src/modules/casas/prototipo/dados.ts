// PROTÓTIPO (ticket #7): os estados e os dados fictícios das telas de Casa.
export const telas = [
  { key: "painel", name: "Painel" },
  { key: "seletor", name: "Seletor aberto" },
  { key: "sem-casa", name: "Sem Casa" },
  { key: "nova", name: "Nova Casa" },
] as const;

export type Tela = (typeof telas)[number]["key"];

export const usuario = { nome: "Ana Teste", email: "ana@exemplo.com" };

export const casas = [
  { id: "casa-praia", nome: "Casa da Praia", papel: "Administrador" },
  { id: "casa-centro", nome: "Apartamento Centro", papel: "Membro" },
  { id: "casa-sitio", nome: "Sítio Água Branca", papel: "Administrador" },
] as const;

export const atual = casas[0];

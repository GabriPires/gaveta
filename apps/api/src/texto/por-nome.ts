/** A ordem alfabética em português, sem ligar para acentos e maiúsculas. */
export const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });

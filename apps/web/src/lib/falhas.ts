/** A falha de uma ação que não é uma recusa com mensagem própria: sem conexão, ou um erro qualquer. */
export function mensagemDaFalha(motivo: string, acao: string): string {
  if (motivo === "SEM_CONEXAO") {
    return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
  }
  return `Não foi possível ${acao}. Tente de novo.`;
}

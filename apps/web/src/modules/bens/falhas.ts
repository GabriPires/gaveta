/** A falha de uma ação dos Bens e dos Cômodos que não é uma recusa com mensagem própria. */
export function mensagemDaFalha(motivo: string, acao: string): string {
  if (motivo === "SEM_CONEXAO") {
    return "Não foi possível falar com o Gaveta. Confira a conexão e tente de novo.";
  }
  return `Não foi possível ${acao}. Tente de novo.`;
}

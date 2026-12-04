/** O e-mail como o Gaveta guarda e compara: sem espaços nas pontas e em minúsculas, como o Better Auth. */
export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

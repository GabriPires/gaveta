// As datas como o Gaveta mostra: as do calendário no formato do datador, e os
// instantes no relógio de quem vê (ADR 0013).

/** Os meses em três letras, como o datador e o Dia mostram. */
export const meses = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
];

/** Uma data do calendário (AAAA-MM-DD) no formato do datador: "03 DEZ 2026" (DESIGN.md). */
export function dataDoCarimbo(data: string): string {
  const [ano, mes, dia] = data.split("-");
  return `${dia} ${meses[Number(mes) - 1]} ${ano}`;
}

/** "30 NOV", a forma curta do datador, sem o ano. */
export function dataCurtaDoCarimbo(data: string): string {
  return dataDoCarimbo(data).slice(0, 6);
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/**
 * O dia de um instante (em ISO 8601) no relógio de quem vê, como data do
 * calendário (AAAA-MM-DD). Instantes aparecem no fuso de quem vê (ADR 0013).
 */
export function dataDeQuemVe(instante: string | Date): string {
  const data = new Date(instante);
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

/** A hora de um instante (em ISO 8601) no relógio de quem vê: "14:05". */
export function horaDeQuemVe(instante: string): string {
  const data = new Date(instante);
  return `${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`;
}

/** O dia de hoje no relógio de quem vê, como data do calendário (AAAA-MM-DD). */
export function hojeDeQuemVe(): string {
  return dataDeQuemVe(new Date());
}

/** Um instante (em ISO 8601) no relógio de quem vê, no formato do datador: "18 MAR 2026, 14:05". */
export function instanteDeQuemVe(instante: string): string {
  return `${dataDoCarimbo(dataDeQuemVe(instante))}, ${horaDeQuemVe(instante)}`;
}

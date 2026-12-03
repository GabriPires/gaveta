// PROTÓTIPO (ticket #4): formatação de reais e datas para as telas de exemplo.

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 124980 → "R$ 1.249,80" */
export function brl(centavos: number) {
  // O Intl separa "R$" do número com um espaço que não quebra a linha.
  return reais.format(centavos / 100);
}

/** 124980 → "1.249,80" */
export function valor(centavos: number) {
  return brl(centavos).replace(/^R\$\s/, "");
}

/** "2026-12-03" → "03/12/2026" */
export function data(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/** "2026-12-03" → "03/12" */
export function diaMes(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

/** "2026-12-03" → "03 DEZ 2026", como num datador de carimbo. */
export function datador(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d} ${meses[Number(m) - 1]} ${a}`;
}

/** "2026-12-03" → "03 DEZ" */
export function datadorCurto(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d} ${meses[Number(m) - 1]}`;
}

export function dias(n: number) {
  return n === 1 ? "1 dia" : `${n} dias`;
}

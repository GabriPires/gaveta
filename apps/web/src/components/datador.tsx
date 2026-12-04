import { Carimbo } from "@/components/carimbo";

const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

/** Uma data do calendário (AAAA-MM-DD) no formato do datador: "03 DEZ 2026" (DESIGN.md). */
export function dataDoCarimbo(data: string): string {
  const [ano, mes, dia] = data.split("-");
  return `${dia} ${meses[Number(mes) - 1]} ${ano}`;
}

/** O dia de hoje no relógio de quem vê, como data do calendário (AAAA-MM-DD). */
export function hojeDeQuemVe(): string {
  const agora = new Date();
  const doisDigitos = (n: number) => String(n).padStart(2, "0");
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}

/**
 * O datador de hoje. Dentro de uma Casa, passe o "hoje" dela, que a API calcula
 * pelo fuso da Casa (ADR 0013); fora dela, vale o dia de quem vê.
 */
export function Datador({
  hoje = hojeDeQuemVe(),
  className,
}: {
  hoje?: string;
  className?: string;
}) {
  return <Carimbo linhas={[dataDoCarimbo(hoje)]} size="sm" className={className} />;
}

import { Carimbo } from "@/components/carimbo";

const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

/** A data no formato do datador: "03 DEZ 2026" (DESIGN.md). */
export function dataDoCarimbo(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  return `${dia} ${meses[data.getMonth()]} ${data.getFullYear()}`;
}

/** O datador de hoje, no dia de quem vê. */
export function Datador({ className }: { className?: string }) {
  return <Carimbo linhas={[dataDoCarimbo(new Date())]} size="sm" className={className} />;
}

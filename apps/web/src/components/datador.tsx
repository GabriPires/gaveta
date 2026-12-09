import { Carimbo } from "@/components/carimbo";
import { dataDoCarimbo, hojeDeQuemVe } from "@/lib/datas";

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

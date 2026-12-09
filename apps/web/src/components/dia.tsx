import { cn } from "cn";

const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/**
 * A data de um prazo, o maior texto da linha (DESIGN.md, Dia): o dia em
 * numerais condensados e, embaixo, o mês em caixa alta e tinta apagada.
 */
export function Dia({ data, className }: { data: string; className?: string }) {
  const [, mes, dia] = data.split("-");
  return (
    <time dateTime={data} className={cn("flex w-10 flex-col items-center gap-0.5", className)}>
      <span className="text-date font-stretch-condensed">{dia}</span>
      <span className="text-[0.72rem] leading-none font-[650] tracking-[0.06em] text-muted-foreground uppercase">
        {meses[Number(mes) - 1]}
      </span>
    </time>
  );
}

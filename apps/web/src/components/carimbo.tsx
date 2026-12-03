import { cn } from "cn";

export type Tinta = "violeta" | "ocre" | "vermelha" | "cinza";

/** FNV-1a de 32 bits, sobre os bytes em UTF-8. */
function fnv1a(texto: string): number {
  let h = 2166136261;
  for (const byte of new TextEncoder().encode(texto)) {
    h ^= byte;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * As falhas de tinta e o giro de um carimbo, derivados da semente (o id do
 * registro, ou o texto): o mesmo registro sai sempre igual, e dois registros
 * nunca saem iguais (DESIGN.md).
 */
function marcasDaSemente(semente: string): React.CSSProperties {
  const h = fnv1a(semente);
  return {
    "--carimbo-offset-x": `${h % 220}px`,
    "--carimbo-offset-y": `${(h >>> 8) % 220}px`,
    "--carimbo-rotate": `${((h >>> 16) % 31) / 10 - 1.5}deg`,
  } as React.CSSProperties;
}

export interface CarimboProps {
  /** As linhas do carimbo: a primeira em destaque, as outras menores. */
  linhas: readonly [string, ...string[]];
  /** O sentido da tinta (violeta: em dia, pago, coberto). */
  tinta?: Tinta;
  size?: "sm" | "lg";
  /** O id do registro; sem ele, o próprio texto. */
  semente?: string;
  className?: string;
}

/** O carimbo datado de tinta, a assinatura do sistema visual (DESIGN.md, Carimbo). */
export function Carimbo({ linhas, tinta, size, semente, className }: CarimboProps) {
  const [primeira, ...outras] = linhas;
  return (
    <span
      className={cn("carimbo", className)}
      data-tinta={tinta === "violeta" ? undefined : tinta}
      data-size={size}
      style={marcasDaSemente(semente ?? linhas.join(" "))}
    >
      <span>{primeira}</span>
      {outras.map((linha) => (
        <span key={linha} className="text-[0.84em] font-[660]">
          {linha}
        </span>
      ))}
    </span>
  );
}

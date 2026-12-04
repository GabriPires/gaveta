import { cn } from "cn";

/** O nome "Gaveta" no topo da casca parda (DESIGN.md, Marca). */
export function Marca({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-[1.35rem] font-[800] tracking-[0.12em] uppercase font-stretch-condensed",
        className,
      )}
    >
      Gaveta
    </span>
  );
}

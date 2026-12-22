// PROTÓTIPO (ticket #9): barra para alternar variantes. Sai do código quando a variante for escolhida.
import { useEffect } from "react";

export interface PrototypeSwitcherProps {
  variants: readonly { key: string; name: string }[];
  current: string;
  onChange: (key: string) => void;
  extra?: React.ReactNode;
}

export function PrototypeSwitcher({ variants, current, onChange, extra }: PrototypeSwitcherProps) {
  const index = Math.max(
    0,
    variants.findIndex((v) => v.key === current),
  );
  const go = (delta: number) => {
    const next = variants[(index + delta + variants.length) % variants.length];
    if (next) onChange(next.key);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (import.meta.env.PROD) return null;
  const variant = variants[index];
  return (
    <div className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center whitespace-nowrap max-lg:bottom-18 justify-center gap-2 rounded-full bg-black px-3 py-1.5 font-mono text-xs text-white shadow-lg">
      <button type="button" onClick={() => go(-1)} className="px-1">
        ←
      </button>
      <span>
        {variant?.key} ({variant?.name})
      </span>
      <button type="button" onClick={() => go(1)} className="px-1">
        →
      </button>
      {extra}
    </div>
  );
}

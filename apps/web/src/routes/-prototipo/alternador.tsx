// PROTÓTIPO (ticket #4): a barra flutuante que troca de direção com as setas.
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon, LayoutGridIcon } from "lucide-react";
import { useEffect } from "react";
import { type DirecaoId, direcoes, type TelaId, telas } from "./catalogo";

export function Alternador({ tela, direcao }: { tela: TelaId; direcao: DirecaoId }) {
  const navigate = useNavigate();
  const indice = direcoes.findIndex((d) => d.id === direcao);
  const atual = direcoes[indice] ?? direcoes[0];

  useEffect(() => {
    function ir(passo: number) {
      const proxima = direcoes[(indice + passo + direcoes.length) % direcoes.length] ?? direcoes[0];
      navigate({
        to: "/prototipo/$tela",
        params: { tela },
        search: { variant: proxima.id },
        replace: true,
      });
    }
    function aoTeclar(evento: KeyboardEvent) {
      const alvo = evento.target as HTMLElement;
      if (alvo.closest("input, textarea, select, [contenteditable]")) return;
      if (evento.key === "ArrowLeft") ir(-1);
      if (evento.key === "ArrowRight") ir(1);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [indice, navigate, tela]);

  if (!import.meta.env.DEV) return null;

  const anterior = direcoes[(indice - 1 + direcoes.length) % direcoes.length] ?? direcoes[0];
  const proxima = direcoes[(indice + 1) % direcoes.length] ?? direcoes[0];
  const nomeDaTela = telas.find((t) => t.id === tela)?.nome;

  return (
    <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-zinc-950 p-1 font-sans text-[13px] text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] lg:bottom-5">
      <Link
        to="/prototipo/$tela"
        params={{ tela }}
        search={{ variant: anterior.id }}
        replace
        aria-label="Direção anterior"
        className="flex size-8 items-center justify-center rounded-full hover:bg-white/15"
      >
        <ChevronLeftIcon className="size-4" />
      </Link>
      <span className="px-2 whitespace-nowrap">
        {atual.letra} · {atual.nome} <span className="text-white/60">— {nomeDaTela}</span>
      </span>
      <Link
        to="/prototipo/$tela"
        params={{ tela }}
        search={{ variant: proxima.id }}
        replace
        aria-label="Próxima direção"
        className="flex size-8 items-center justify-center rounded-full hover:bg-white/15"
      >
        <ChevronRightIcon className="size-4" />
      </Link>
      <Link
        to="/prototipo"
        search={{ tela }}
        aria-label="Galeria"
        className="flex size-8 items-center justify-center rounded-full hover:bg-white/15"
      >
        <LayoutGridIcon className="size-4" />
      </Link>
    </div>
  );
}

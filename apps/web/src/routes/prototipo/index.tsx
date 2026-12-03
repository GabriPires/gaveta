// PROTÓTIPO (ticket #4): a galeria com as duas direções lado a lado, em celular e desktop.
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLinkIcon } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { z } from "zod";
import { direcoes, telas } from "../-prototipo/catalogo";

export const Route = createFileRoute("/prototipo/")({
  validateSearch: z.object({
    tela: z.enum(["painel", "bem", "compra", "contas"]).catch("painel"),
  }),
  component: Galeria,
});

const desktop = { largura: 1280, altura: 800 };
const celular = { largura: 390, altura: 844 };

function Galeria() {
  const { tela } = Route.useSearch();
  return (
    <div className="min-h-svh bg-zinc-200 font-sans text-zinc-900">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 bg-zinc-100/95 px-6 py-3 backdrop-blur">
        <div>
          <h1 className="text-[15px] font-semibold">Gaveta · protótipos das direções visuais</h1>
          <p className="text-[13px] text-zinc-600">
            Dados fictícios. Protótipo para jogar fora: só o tema da direção escolhida fica.
          </p>
        </div>
        <nav className="flex gap-1 rounded-lg bg-zinc-200 p-1 text-[13px]">
          {telas.map((t) => (
            <Link
              key={t.id}
              to="/prototipo"
              search={{ tela: t.id }}
              className="rounded-md px-3 py-1.5 font-medium text-zinc-600 hover:text-zinc-900 aria-[current=page]:bg-white aria-[current=page]:text-zinc-900 aria-[current=page]:shadow-sm"
              activeOptions={{ includeSearch: true }}
            >
              {t.nome}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex flex-col gap-10 px-6 py-6">
        <Linha titulo="Desktop · 1280 × 800">
          {direcoes.map((d) => (
            <Moldura
              key={d.id}
              rotulo={`${d.letra} · ${d.nome}`}
              src={`/prototipo/${tela}?variant=${d.id}&moldura=true`}
              aberta={`/prototipo/${tela}?variant=${d.id}`}
              {...desktop}
            />
          ))}
        </Linha>
        <Linha titulo="Celular · 390 × 844">
          {direcoes.map((d) => (
            <div key={d.id} className="flex justify-center">
              <div className="w-full max-w-[22rem]">
                <Moldura
                  rotulo={`${d.letra} · ${d.nome}`}
                  src={`/prototipo/${tela}?variant=${d.id}&moldura=true`}
                  aberta={`/prototipo/${tela}?variant=${d.id}`}
                  {...celular}
                />
              </div>
            </div>
          ))}
        </Linha>
      </main>
    </div>
  );
}

function Linha({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[13px] font-semibold tracking-wide text-zinc-500 uppercase">{titulo}</h2>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">{children}</div>
    </section>
  );
}

function Moldura({
  rotulo,
  src,
  aberta,
  largura,
  altura,
}: {
  rotulo: string;
  src: string;
  aberta: string;
  largura: number;
  altura: number;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.5);

  useLayoutEffect(() => {
    const elemento = caixa.current;
    if (!elemento) return;
    const observador = new ResizeObserver(([entrada]) => {
      if (entrada) setEscala(Math.min(1, entrada.contentRect.width / largura));
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [largura]);

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="flex items-center justify-between text-[13px]">
        <span className="font-semibold">{rotulo}</span>
        <a
          href={aberta}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-zinc-600 hover:text-zinc-900"
        >
          Abrir em tela cheia
          <ExternalLinkIcon className="size-3.5" />
        </a>
      </figcaption>
      <div
        ref={caixa}
        className="w-full overflow-hidden rounded-lg bg-white shadow-[0_2px_12px_-4px_rgb(0_0_0/0.25)] ring-1 ring-zinc-300"
        style={{ height: altura * escala }}
      >
        <iframe
          title={rotulo}
          src={src}
          width={largura}
          height={altura}
          className="origin-top-left border-0"
          style={{ transform: `scale(${escala})` }}
        />
      </div>
    </figure>
  );
}

// PROTÓTIPO (ticket #10): três variantes das telas de Bens e Cômodos, em
// /prototipo/bens?variant=A&tela=lista. Sai do código quando a variante for escolhida; fica só no
// histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { BensA } from "@/modules/bens/prototipo-bens/bens-a";
import { BensB } from "@/modules/bens/prototipo-bens/bens-b";
import { BensC } from "@/modules/bens/prototipo-bens/bens-c";
import { type TelaDosBens, telasDosBens } from "@/modules/bens/prototipo-bens/dados";

const variants = [
  { key: "A", name: "Lista e detalhe" },
  { key: "B", name: "Livro dos Bens" },
  { key: "C", name: "Gavetas por Cômodo" },
] as const;

export const Route = createFileRoute("/prototipo/bens")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z.enum(telasDosBens.map((t) => t.key) as [TelaDosBens, ...TelaDosBens[]]).catch("lista"),
  }),
  component: PrototipoBens,
});

function PrototipoBens() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  // A chave remonta a variante a cada troca, para o estado inicial seguir a tela escolhida.
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <BensA key={chave} tela={tela} />}
      {variant === "B" && <BensB key={chave} tela={tela} />}
      {variant === "C" && <BensC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as TelaDosBens }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDosBens.map((opcao) => (
              <option key={opcao.key} value={opcao.key} className="text-black">
                {opcao.name}
              </option>
            ))}
          </select>
        }
      />
    </>
  );
}

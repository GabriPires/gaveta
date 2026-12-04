// PROTÓTIPO (ticket #7): três variantes de criar Casa e do seletor de Casa, em
// /prototipo/casas?variant=A&tela=painel. Sai do código quando a variante for escolhida; fica só
// no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { type Tela, telas } from "@/modules/casas/prototipo/dados";
import { VarianteA } from "@/modules/casas/prototipo/variante-a";
import { VarianteB } from "@/modules/casas/prototipo/variante-b";
import { VarianteC } from "@/modules/casas/prototipo/variante-c";

const variants = [
  { key: "A", name: "Menu da casca" },
  { key: "B", name: "Gaveta de Casas" },
  { key: "C", name: "Livro de Casas" },
] as const;

export const Route = createFileRoute("/prototipo/casas")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z.enum(telas.map((t) => t.key) as [Tela, ...Tela[]]).catch("painel"),
  }),
  component: PrototipoCasas,
});

function PrototipoCasas() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  // A chave remonta a variante a cada troca, para o estado inicial seguir a tela escolhida.
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <VarianteA key={chave} tela={tela} />}
      {variant === "B" && <VarianteB key={chave} tela={tela} />}
      {variant === "C" && <VarianteC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as Tela }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telas.map((opcao) => (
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

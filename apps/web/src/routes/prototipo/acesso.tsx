// PROTÓTIPO (ticket #5): três variantes das telas de acesso, em /prototipo/acesso?variant=A&tela=entrar.
// Sai do código quando a variante for escolhida; fica só no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { telas } from "@/modules/acesso/prototipo/telas";
import { VarianteA } from "@/modules/acesso/prototipo/variante-a";
import { VarianteB } from "@/modules/acesso/prototipo/variante-b";
import { VarianteC } from "@/modules/acesso/prototipo/variante-c";

const variants = [
  { key: "A", name: "Envelope aberto" },
  { key: "B", name: "Ficha" },
  { key: "C", name: "Livro de registro" },
] as const;

export const Route = createFileRoute("/prototipo/acesso")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z.enum(telas.map((t) => t.key) as [string, ...string[]]).catch("entrar"),
  }),
  component: PrototipoAcesso,
});

function PrototipoAcesso() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const t = tela as (typeof telas)[number]["key"];
  return (
    <>
      {variant === "A" && <VarianteA tela={t} />}
      {variant === "B" && <VarianteB tela={t} />}
      {variant === "C" && <VarianteC tela={t} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) => navigate({ search: (s) => ({ ...s, tela: event.target.value }) })}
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

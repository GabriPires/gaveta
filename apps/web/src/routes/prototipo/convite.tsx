// PROTÓTIPO (ticket #8): três variantes da tela do link do Convite, em
// /prototipo/convite?variant=A&tela=criar-acesso. Sai do código quando a variante for
// escolhida; fica só no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { type TelaDoLink, telasDoLink } from "@/modules/casas/prototipo-convites/dados";
import { LinkA } from "@/modules/casas/prototipo-convites/link-a";
import { LinkB } from "@/modules/casas/prototipo-convites/link-b";
import { LinkC } from "@/modules/casas/prototipo-convites/link-c";

const variants = [
  { key: "A", name: "Envelope aberto" },
  { key: "B", name: "A carta no pardo" },
  { key: "C", name: "Um passo de cada vez" },
] as const;

export const Route = createFileRoute("/prototipo/convite")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z
      .enum(telasDoLink.map((t) => t.key) as [TelaDoLink, ...TelaDoLink[]])
      .catch("criar-acesso"),
  }),
  component: PrototipoConvite,
});

function PrototipoConvite() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <LinkA key={chave} tela={tela} />}
      {variant === "B" && <LinkB key={chave} tela={tela} />}
      {variant === "C" && <LinkC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as TelaDoLink }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDoLink.map((opcao) => (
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

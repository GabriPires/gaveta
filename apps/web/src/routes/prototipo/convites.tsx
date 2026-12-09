// PROTÓTIPO (ticket #8): três variantes dos Convites da Casa, vistos pelo Administrador, em
// /prototipo/convites?variant=A&tela=lista. Sai do código quando a variante for escolhida; fica
// só no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { ConvitesA } from "@/modules/casas/prototipo-convites/convites-a";
import { ConvitesB } from "@/modules/casas/prototipo-convites/convites-b";
import { ConvitesC } from "@/modules/casas/prototipo-convites/convites-c";
import { type TelaDosConvites, telasDosConvites } from "@/modules/casas/prototipo-convites/dados";

const variants = [
  { key: "A", name: "Seção Pessoas" },
  { key: "B", name: "Lista e painel" },
  { key: "C", name: "Pelo seletor" },
] as const;

export const Route = createFileRoute("/prototipo/convites")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z
      .enum(telasDosConvites.map((t) => t.key) as [TelaDosConvites, ...TelaDosConvites[]])
      .catch("lista"),
  }),
  component: PrototipoConvites,
});

function PrototipoConvites() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  // A chave remonta a variante a cada troca, para o estado inicial seguir a tela escolhida.
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <ConvitesA key={chave} tela={tela} />}
      {variant === "B" && <ConvitesB key={chave} tela={tela} />}
      {variant === "C" && <ConvitesC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as TelaDosConvites }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDosConvites.map((opcao) => (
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

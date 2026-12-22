// PROTÓTIPO (ticket #9): três variantes da administração da Casa e da exclusão do acesso, em
// /prototipo/casa?variant=A&tela=membros. Sai do código quando a variante for escolhida; fica só
// no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { CasaA } from "@/modules/casas/prototipo-casa/casa-a";
import { CasaB } from "@/modules/casas/prototipo-casa/casa-b";
import { CasaC } from "@/modules/casas/prototipo-casa/casa-c";
import { type TelaDaCasa, telasDaCasa } from "@/modules/casas/prototipo-casa/dados";

const variants = [
  { key: "A", name: "Tudo numa folha" },
  { key: "B", name: "Lista e painel" },
  { key: "C", name: "Gavetas da Casa" },
] as const;

export const Route = createFileRoute("/prototipo/casa")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z.enum(telasDaCasa.map((t) => t.key) as [TelaDaCasa, ...TelaDaCasa[]]).catch("membros"),
  }),
  component: PrototipoCasa,
});

function PrototipoCasa() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  // A chave remonta a variante a cada troca, para o estado inicial seguir a tela escolhida.
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <CasaA key={chave} tela={tela} />}
      {variant === "B" && <CasaB key={chave} tela={tela} />}
      {variant === "C" && <CasaC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as TelaDaCasa }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDaCasa.map((opcao) => (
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

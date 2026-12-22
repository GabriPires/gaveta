// PROTÓTIPO (ticket #11): três variantes das telas de Compra, em
// /prototipo/compras?variant=A&tela=nova. Sai do código quando a variante for escolhida; fica só no
// histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { ComprasA } from "@/modules/compras/prototipo-compras/compras-a";
import { ComprasB } from "@/modules/compras/prototipo-compras/compras-b";
import { ComprasC } from "@/modules/compras/prototipo-compras/compras-c";
import { type TelaDaCompra, telasDaCompra } from "@/modules/compras/prototipo-compras/dados";

const variants = [
  { key: "A", name: "Folha inteira" },
  { key: "B", name: "Bem primeiro" },
  { key: "C", name: "Livro de Compras" },
] as const;

export const Route = createFileRoute("/prototipo/compras")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z
      .enum(telasDaCompra.map((t) => t.key) as [TelaDaCompra, ...TelaDaCompra[]])
      .catch("nova"),
  }),
  component: PrototipoCompras,
});

function PrototipoCompras() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  // A chave remonta a variante a cada troca, para o estado inicial seguir a tela escolhida.
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <ComprasA key={chave} tela={tela} />}
      {variant === "B" && <ComprasB key={chave} tela={tela} />}
      {variant === "C" && <ComprasC key={chave} tela={tela} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) =>
              navigate({ search: (s) => ({ ...s, tela: event.target.value as TelaDaCompra }) })
            }
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDaCompra.map((opcao) => (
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

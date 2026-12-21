// PROTÓTIPO (ticket #6): três variantes de troca de senha do Usuário logado, em
// /prototipo/troca-de-senha?variant=A&tela=entrada. Sai do código quando a variante for
// escolhida; fica só no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { type TelaDaTroca, telasDaTroca } from "@/modules/acesso/prototipo-senha/dados";
import { TrocaA } from "@/modules/acesso/prototipo-senha/troca-a";
import { TrocaB } from "@/modules/acesso/prototipo-senha/troca-b";
import { TrocaC } from "@/modules/acesso/prototipo-senha/troca-c";

const variants = [
  { key: "A", name: "Preferências" },
  { key: "B", name: "Janela pelo Membro" },
  { key: "C", name: "No envelope" },
] as const;

export const Route = createFileRoute("/prototipo/troca-de-senha")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z
      .enum(telasDaTroca.map((t) => t.key) as [TelaDaTroca, ...TelaDaTroca[]])
      .catch("entrada"),
  }),
  component: PrototipoTrocaDeSenha,
});

function PrototipoTrocaDeSenha() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const ir = (proxima: TelaDaTroca) => navigate({ search: (s) => ({ ...s, tela: proxima }) });
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <TrocaA key={chave} tela={tela} ir={ir} />}
      {variant === "B" && <TrocaB key={chave} tela={tela} ir={ir} />}
      {variant === "C" && <TrocaC key={chave} tela={tela} ir={ir} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) => ir(event.target.value as TelaDaTroca)}
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDaTroca.map((opcao) => (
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

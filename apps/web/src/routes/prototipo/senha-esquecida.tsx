// PROTÓTIPO (ticket #6): três variantes de "Esqueci a senha" e da tela da nova senha, em
// /prototipo/senha-esquecida?variant=A&tela=pedir. Sai do código quando a variante for
// escolhida; fica só no histórico da branch.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { type TelaDaRecuperacao, telasDaRecuperacao } from "@/modules/acesso/prototipo-senha/dados";
import { RecuperacaoA } from "@/modules/acesso/prototipo-senha/recuperacao-a";
import { RecuperacaoB } from "@/modules/acesso/prototipo-senha/recuperacao-b";
import { RecuperacaoC } from "@/modules/acesso/prototipo-senha/recuperacao-c";

const variants = [
  { key: "A", name: "Telas próprias" },
  { key: "B", name: "A carta no pardo" },
  { key: "C", name: "Tudo na entrada" },
] as const;

export const Route = createFileRoute("/prototipo/senha-esquecida")({
  validateSearch: z.object({
    variant: z.enum(["A", "B", "C"]).catch("A"),
    tela: z
      .enum(telasDaRecuperacao.map((t) => t.key) as [TelaDaRecuperacao, ...TelaDaRecuperacao[]])
      .catch("entrar"),
  }),
  component: PrototipoSenhaEsquecida,
});

function PrototipoSenhaEsquecida() {
  const { variant, tela } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const ir = (proxima: TelaDaRecuperacao) => navigate({ search: (s) => ({ ...s, tela: proxima }) });
  const chave = `${variant}-${tela}`;
  return (
    <>
      {variant === "A" && <RecuperacaoA key={chave} tela={tela} ir={ir} />}
      {variant === "B" && <RecuperacaoB key={chave} tela={tela} ir={ir} />}
      {variant === "C" && <RecuperacaoC key={chave} tela={tela} ir={ir} />}
      <PrototypeSwitcher
        variants={variants}
        current={variant}
        onChange={(key) => navigate({ search: (s) => ({ ...s, variant: key as "A" }) })}
        extra={
          <select
            value={tela}
            onChange={(event) => ir(event.target.value as TelaDaRecuperacao)}
            className="rounded bg-white/15 px-1 py-0.5"
          >
            {telasDaRecuperacao.map((opcao) => (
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

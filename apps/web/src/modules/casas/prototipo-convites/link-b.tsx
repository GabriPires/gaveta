// PROTÓTIPO (ticket #8), variante B, "A carta no pardo": o papel pardo, que nas telas de
// acesso traz a frase do Gaveta, vira o próprio Convite, carimbado com o prazo (ou com o
// motivo de não valer mais). O lado do papel ofício fica só com a ação. No celular, o
// cabeçalho pardo cresce para levar o Convite.
import { Carimbo, type Tinta } from "@/components/carimbo";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { conviteDoLink, type TelaDoLink } from "@/modules/casas/prototipo-convites/dados";
import {
  Aceitar,
  CriarAcesso,
  Entrar,
  ehFim,
  FimDoConvite,
  OutroEmail,
} from "@/modules/casas/prototipo-convites/link-pecas";

const carimboDaCarta: Record<TelaDoLink, { linhas: [string, ...string[]]; tinta: Tinta } | null> = {
  "criar-acesso": { linhas: ["Vale até", "18 MAR 2026"], tinta: "violeta" },
  entrar: { linhas: ["Vale até", "18 MAR 2026"], tinta: "violeta" },
  aceitar: { linhas: ["Vale até", "18 MAR 2026"], tinta: "violeta" },
  "outro-email": { linhas: ["Vale até", "18 MAR 2026"], tinta: "violeta" },
  expirado: { linhas: ["Expirou", "18 MAR 2026"], tinta: "vermelha" },
  cancelado: { linhas: ["Cancelado"], tinta: "cinza" },
  aceito: { linhas: ["Aceito", "12 MAR 2026"], tinta: "violeta" },
  invalido: null,
};

const titulos: Record<"criar-acesso" | "entrar" | "aceitar" | "outro-email", string> = {
  "criar-acesso": "Crie o seu acesso",
  entrar: "Entre para aceitar",
  aceitar: "Aceite o Convite",
  "outro-email": "Entre com o e-mail do Convite",
};

function Carta({ tela, celular }: { tela: TelaDoLink; celular?: boolean }) {
  const carimbo = carimboDaCarta[tela];
  if (!carimbo) {
    return (
      <p className={celular ? "text-title" : "text-headline"}>Um link de Convite do Gaveta.</p>
    );
  }
  return (
    <div className="flex flex-col items-start gap-4">
      <p className={celular ? "text-[1.2rem] leading-snug font-[680]" : "text-headline"}>
        {conviteDoLink.convidadoPor} convidou você para a Casa “{conviteDoLink.casa}” no Gaveta.
      </p>
      {!celular && (
        <p className="text-sidebar-foreground/80">
          Na Casa, quem mora junto reúne as notas fiscais, as Garantias e as Contas, com quem
          cadastrou e quando.
        </p>
      )}
      <Carimbo
        linhas={carimbo.linhas}
        tinta={carimbo.tinta}
        size={celular ? "sm" : undefined}
        semente={`carta-${tela}`}
      />
    </div>
  );
}

export function LinkB({ tela }: { tela: TelaDoLink }) {
  const acao = ehFim(tela) ? (
    <FimDoConvite tela={tela} semCarimbo />
  ) : (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-display max-lg:text-[1.75rem]">{titulos[tela]}</h1>
        <p className="text-meta text-muted-foreground">
          {tela === "criar-acesso" && "Você ainda não tem acesso ao Gaveta."}
          {tela === "entrar" && "Você já tem acesso com este e-mail."}
          {tela === "aceitar" && "Ao aceitar, você vira Membro da Casa."}
          {tela === "outro-email" && "O Convite vale só para o e-mail que o recebeu."}
        </p>
      </div>
      {tela === "criar-acesso" && <CriarAcesso />}
      {tela === "entrar" && <Entrar />}
      {tela === "aceitar" && <Aceitar />}
      {tela === "outro-email" && <OutroEmail />}
    </div>
  );

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(22rem,5fr)_7fr]">
      <aside className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <Marca />
        <div className="max-w-sm">
          <Carta tela={tela} />
        </div>
        <Datador className="self-start" />
      </aside>
      <header className="flex flex-col gap-4 bg-sidebar px-4 pt-3 pb-5 text-sidebar-foreground lg:hidden">
        <div className="flex h-8 items-center justify-between">
          <Marca />
          <Datador />
        </div>
        <Carta tela={tela} celular />
      </header>
      <main className="flex items-start justify-center px-4 py-8 lg:items-center lg:px-10">
        <div className="w-full max-w-sm">{acao}</div>
      </main>
    </div>
  );
}

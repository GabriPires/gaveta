// PROTÓTIPO (ticket #8), variante C, "Um passo de cada vez": uma coluna só, também no desktop,
// com a faixa parda no topo. Primeiro o Convite numa folha, com um único botão; depois o
// acesso (criar ou entrar); por fim, a Casa. As etapas aparecem numa régua em cima.
import { cn } from "cn";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";
import { Button } from "@/components/ui/button";
import {
  conviteDoLink,
  dataCurta,
  type TelaDoLink,
} from "@/modules/casas/prototipo-convites/dados";
import {
  CriarAcesso,
  Entrar,
  ehFim,
  FimDoConvite,
  OutroEmail,
} from "@/modules/casas/prototipo-convites/link-pecas";

const etapas = ["Convite", "Acesso", "Casa"] as const;

function Regua({ atual }: { atual: number }) {
  return (
    <ol className="flex items-center gap-2 text-label">
      {etapas.map((etapa, indice) => (
        <li
          key={etapa}
          className={cn(
            "flex items-center gap-2",
            indice > atual ? "text-muted-foreground" : "text-foreground",
          )}
        >
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full border text-[0.75rem]",
              indice < atual && "border-primary bg-primary text-primary-foreground",
              indice === atual && "border-primary text-primary",
            )}
          >
            {indice < atual ? <CheckIcon className="size-3.5" /> : indice + 1}
          </span>
          {etapa}
          {indice < etapas.length - 1 && <span className="h-px w-6 bg-border" />}
        </li>
      ))}
    </ol>
  );
}

function FolhaDoConvite({ compacta, onAceitar }: { compacta?: boolean; onAceitar?: () => void }) {
  return (
    <div className="flex flex-col gap-4 rounded-[0.2rem] bg-card p-5 ring-1 ring-border">
      <div className="flex flex-col gap-1">
        <p className="text-muted-foreground">{conviteDoLink.convidadoPor} convidou você para</p>
        <p className={compacta ? "text-title" : "text-display max-lg:text-[1.75rem]"}>
          {conviteDoLink.casa}
        </p>
        <p className="text-meta text-muted-foreground">
          para {conviteDoLink.email} · vale até {dataCurta(conviteDoLink.expiraEm)}
        </p>
      </div>
      {onAceitar && (
        <Button size="lg" className="h-10 w-full" onClick={onAceitar}>
          Aceitar o Convite
        </Button>
      )}
    </div>
  );
}

export function LinkC({ tela }: { tela: TelaDoLink }) {
  const [etapa, setEtapa] = useState(tela === "criar-acesso" || tela === "entrar" ? 1 : 0);

  let conteudo: React.ReactNode;
  if (ehFim(tela)) {
    conteudo = <FimDoConvite tela={tela} />;
  } else if (etapa === 2) {
    conteudo = (
      <>
        <Regua atual={2} />
        <p className="text-headline">Pronto. Você é Membro de {conviteDoLink.casa}.</p>
        <Button size="lg" className="h-10 w-full">
          Abrir a Casa
        </Button>
      </>
    );
  } else if (etapa === 0) {
    conteudo = (
      <>
        <Regua atual={0} />
        <FolhaDoConvite onAceitar={() => setEtapa(tela === "aceitar" ? 2 : 1)} />
        {tela === "outro-email" && <OutroEmail />}
      </>
    );
  } else {
    conteudo = (
      <>
        <Regua atual={1} />
        <FolhaDoConvite compacta />
        <div className="flex flex-col gap-1">
          <h1 className="text-headline">
            {tela === "entrar" ? "Entre para aceitar" : "Crie o seu acesso"}
          </h1>
          <p className="text-meta text-muted-foreground">
            {tela === "entrar"
              ? "Você já tem acesso ao Gaveta com este e-mail."
              : "Você ainda não tem acesso ao Gaveta."}
          </p>
        </div>
        {tela === "entrar" ? <Entrar botao="Entrar" /> : <CriarAcesso botao="Criar acesso" />}
      </>
    );
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground lg:px-10">
        <Marca />
        <Datador />
      </header>
      <main className="flex justify-center px-4 py-8 lg:py-14">
        <div className="flex w-full max-w-md flex-col gap-6">{conteudo}</div>
      </main>
    </div>
  );
}

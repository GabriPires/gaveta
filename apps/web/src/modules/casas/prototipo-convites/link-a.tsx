// PROTÓTIPO (ticket #8), variante A, "Envelope aberto": a tela do link é mais uma tela de
// acesso, no Envelope aberto de sempre. O Convite vai no título ("Ana Teste convidou você
// para / Casa da Praia"), e embaixo vem o que o estado pede: criar acesso, entrar, aceitar.
import { EnvelopeAberto } from "@/components/envelope-aberto";
import {
  conviteDoLink,
  dataCurta,
  type TelaDoLink,
} from "@/modules/casas/prototipo-convites/dados";
import {
  Aceitar,
  CriarAcesso,
  Entrar,
  ehFim,
  FimDoConvite,
  OutroEmail,
} from "@/modules/casas/prototipo-convites/link-pecas";

export function LinkA({ tela }: { tela: TelaDoLink }) {
  if (ehFim(tela)) {
    return (
      <EnvelopeAberto>
        <FimDoConvite tela={tela} />
      </EnvelopeAberto>
    );
  }
  return (
    <EnvelopeAberto>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-muted-foreground">{conviteDoLink.convidadoPor} convidou você para</p>
          <h1 className="text-display max-lg:text-[1.75rem]">{conviteDoLink.casa}</h1>
          <p className="text-meta text-muted-foreground">
            O Convite vale até {dataCurta(conviteDoLink.expiraEm)}.
            {tela === "criar-acesso" && " Crie o seu acesso para entrar na Casa."}
            {tela === "entrar" && " Você já tem acesso: entre para aceitar."}
          </p>
        </div>
        {tela === "criar-acesso" && <CriarAcesso />}
        {tela === "entrar" && <Entrar />}
        {tela === "aceitar" && <Aceitar />}
        {tela === "outro-email" && <OutroEmail />}
      </div>
    </EnvelopeAberto>
  );
}

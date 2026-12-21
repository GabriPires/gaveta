// PROTÓTIPO (ticket #6), variante C, "No envelope": a troca é uma tela de acesso, fora da
// casca da Casa, como "Nova Casa": o Envelope aberto, com o Usuário no papel pardo e "Voltar
// para" a Casa no pé. Chega-se pelo ícone da chave no pé da lateral (desktop) e pelo menu do
// seletor de Casa (celular). A senha trocada ganha o carimbo grande.
import { KeyRoundIcon, LogOutIcon } from "lucide-react";
import { Carimbo } from "@/components/carimbo";
import { EnvelopeAberto, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { dataDoCarimbo } from "@/lib/datas";
import {
  CascaDaCasa,
  iconeDoPardo,
  MembroNoPe,
  PainelFicticio,
} from "@/modules/acesso/prototipo-senha/casca";
import { ana, casa, type TelaDaTroca } from "@/modules/acesso/prototipo-senha/dados";
import { CampoSenha, linkDeAcao } from "@/modules/acesso/prototipo-senha/pecas";

function Carta() {
  return (
    <div className="flex flex-col gap-1 lg:gap-3">
      <p className="text-[1.2rem] leading-snug font-[680] lg:text-headline">{ana.nome}</p>
      <p className="text-sidebar-foreground/80">{ana.email}</p>
      <p className="hidden text-sidebar-foreground/80 lg:block">
        Ao trocar a senha, o Gaveta sai dos outros aparelhos em que você está conectado. Este
        continua.
      </p>
    </div>
  );
}

export function TrocaC({ tela, ir }: { tela: TelaDaTroca; ir: (tela: TelaDaTroca) => void }) {
  if (tela === "entrada") {
    return (
      <CascaDaCasa
        pe={
          <MembroNoPe>
            <button
              type="button"
              aria-label="Trocar a senha"
              onClick={() => ir("formulario")}
              className={`${iconeDoPardo} bg-background text-foreground ring-2 ring-ring/50`}
            >
              <KeyRoundIcon />
            </button>
            <span className={iconeDoPardo}>
              <LogOutIcon />
            </span>
          </MembroNoPe>
        }
        menu={{ nome: "Trocar a senha", icone: KeyRoundIcon, onClick: () => ir("formulario") }}
      >
        <PainelFicticio />
      </CascaDaCasa>
    );
  }

  const voltar = (
    <button type="button" onClick={() => ir("entrada")} className={linkDeAcao}>
      Voltar para {casa.nome}
    </button>
  );

  return (
    <EnvelopeAberto carta={<Carta />}>
      {tela === "trocada" ? (
        <div className="flex flex-col items-start gap-6">
          <Carimbo
            linhas={["Senha trocada", dataDoCarimbo(casa.hoje)]}
            size="lg"
            semente="c-senha-trocada"
            className="text-[1.35rem]"
          />
          <div className="flex flex-col gap-2">
            <TituloDoEnvelope>Tudo certo</TituloDoEnvelope>
            <p className="text-muted-foreground">
              O Gaveta saiu dos outros aparelhos. Este continua conectado.
            </p>
          </div>
          <Button size="lg" className="h-10 w-full" onClick={() => ir("entrada")}>
            Voltar para {casa.nome}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <TituloDoEnvelope>Trocar a senha</TituloDoEnvelope>
          <FieldGroup>
            <CampoSenha
              id="c-atual"
              rotulo="Senha atual"
              autoComplete="current-password"
              erro={tela === "senha-errada" ? "A senha atual não confere." : undefined}
            />
            <CampoSenha id="c-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." />
            <CampoSenha id="c-repita" rotulo="Repita a nova senha" />
          </FieldGroup>
          <p className="text-meta text-muted-foreground lg:hidden">
            Ao trocar, o Gaveta sai dos outros aparelhos. Este continua conectado.
          </p>
          <Button size="lg" className="h-10 w-full" onClick={() => ir("trocada")}>
            Trocar a senha
          </Button>
          <p className="text-meta text-muted-foreground">{voltar}</p>
        </div>
      )}
    </EnvelopeAberto>
  );
}

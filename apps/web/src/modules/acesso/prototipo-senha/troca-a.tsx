// PROTÓTIPO (ticket #6), variante A, "Preferências": a tela de Preferências do Usuário, dentro
// da casca da Casa, nasce com a seção Senha (os Lembretes e a exclusão do acesso entram nela
// depois). No desktop, chega-se pelo ícone de Preferências no pé da lateral, ao lado do
// Membro (DESIGN.md); no celular, pelo menu do seletor de Casa.
import { ArrowLeftIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { Carimbo } from "@/components/carimbo";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { dataDoCarimbo } from "@/lib/datas";
import {
  botaoDoCabecalho,
  CascaDaCasa,
  iconeDoPardo,
  MembroNoPe,
  PainelFicticio,
} from "@/modules/acesso/prototipo-senha/casca";
import { ana, casa, type TelaDaTroca } from "@/modules/acesso/prototipo-senha/dados";
import { CampoSenha } from "@/modules/acesso/prototipo-senha/pecas";

export function TrocaA({ tela, ir }: { tela: TelaDaTroca; ir: (tela: TelaDaTroca) => void }) {
  const pe = (destaque: boolean) => (
    <MembroNoPe>
      <button
        type="button"
        aria-label="Preferências"
        onClick={() => ir("formulario")}
        className={
          destaque
            ? `${iconeDoPardo} bg-background text-foreground ring-2 ring-ring/50`
            : iconeDoPardo
        }
      >
        <SettingsIcon />
      </button>
      <span className={iconeDoPardo}>
        <LogOutIcon />
      </span>
    </MembroNoPe>
  );

  if (tela === "entrada") {
    return (
      <CascaDaCasa
        pe={pe(true)}
        menu={{ nome: "Preferências", icone: SettingsIcon, onClick: () => ir("formulario") }}
      >
        <PainelFicticio />
      </CascaDaCasa>
    );
  }

  const trocada = tela === "trocada";
  return (
    <CascaDaCasa
      painelAtivo={false}
      pe={pe(true)}
      cabecalhoCelular={
        <div className="flex h-14 items-center gap-1 px-2">
          <button
            type="button"
            aria-label="Voltar"
            onClick={() => ir("entrada")}
            className={botaoDoCabecalho}
          >
            <ArrowLeftIcon />
          </button>
          <span className="font-[650]">Preferências</span>
        </div>
      }
      rodapeCelular={
        trocada ? undefined : (
          <Button size="lg" className="h-11 w-full" onClick={() => ir("trocada")}>
            Trocar a senha
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-8 px-4 py-6 lg:px-10 lg:py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Preferências</h1>
          <p className="text-meta text-muted-foreground">
            {ana.nome} · {ana.email}
          </p>
        </div>

        <section className="grid gap-4 border-t pt-6 lg:grid-cols-[16rem_minmax(0,26rem)] lg:gap-10">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-title">Senha</h2>
            <p className="text-meta text-muted-foreground">
              Ao trocar, o Gaveta sai dos outros aparelhos em que você está conectado. Este
              continua.
            </p>
          </div>
          {trocada ? (
            <div className="flex flex-col items-start gap-3">
              <Carimbo
                linhas={["Senha trocada", dataDoCarimbo(casa.hoje)]}
                semente="a-senha-trocada"
              />
              <p className="text-muted-foreground">
                O Gaveta saiu dos outros aparelhos. Este continua conectado.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <FieldGroup>
                <CampoSenha
                  id="a-atual"
                  rotulo="Senha atual"
                  autoComplete="current-password"
                  erro={tela === "senha-errada" ? "A senha atual não confere." : undefined}
                />
                <CampoSenha id="a-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." />
                <CampoSenha id="a-repita" rotulo="Repita a nova senha" />
              </FieldGroup>
              <Button
                size="lg"
                className="hidden h-10 self-start lg:inline-flex"
                onClick={() => ir("trocada")}
              >
                Trocar a senha
              </Button>
            </div>
          )}
        </section>

        <p className="border-t pt-6 text-meta text-muted-foreground">
          Os Lembretes e a exclusão do acesso entram nesta tela depois.
        </p>
      </div>
    </CascaDaCasa>
  );
}

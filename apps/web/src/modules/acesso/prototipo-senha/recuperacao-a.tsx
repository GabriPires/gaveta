// PROTÓTIPO (ticket #6), variante A, "Telas próprias": cada passo é uma tela do Envelope
// aberto, como entrar e cadastro. "Esqueci a senha" fica ao lado do rótulo da senha, e a
// nova senha é digitada duas vezes. A senha criada ganha o carimbo grande, como o e-mail
// confirmado.
import { Carimbo } from "@/components/carimbo";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { dataDoCarimbo } from "@/lib/datas";
import { ana, casa, type TelaDaRecuperacao } from "@/modules/acesso/prototipo-senha/dados";
import { CampoEmail, CampoSenha, linkDeAcao, Nota } from "@/modules/acesso/prototipo-senha/pecas";

export function RecuperacaoA({
  tela,
  ir,
}: {
  tela: TelaDaRecuperacao;
  ir: (tela: TelaDaRecuperacao) => void;
}) {
  return (
    <EnvelopeAberto>
      {tela === "entrar" && (
        <div className="flex flex-col gap-6">
          <TituloDoEnvelope>Entrar</TituloDoEnvelope>
          <FieldGroup>
            <CampoEmail id="a-entrar-email" />
            <CampoSenha
              id="a-entrar-senha"
              rotulo="Senha"
              autoComplete="current-password"
              extra={
                <button type="button" onClick={() => ir("pedir")} className={linkDeAcao}>
                  <span className="text-meta">Esqueci a senha</span>
                </button>
              }
            />
          </FieldGroup>
          <Button size="lg" className="h-10 w-full">
            Entrar
          </Button>
          <p className="text-meta text-muted-foreground">
            Ainda não tem acesso? <span className={linkDoEnvelope}>Criar acesso</span>
          </p>
        </div>
      )}

      {tela === "pedir" && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <TituloDoEnvelope>Esqueci a senha</TituloDoEnvelope>
            <p className="text-muted-foreground">
              Informe o e-mail do seu acesso. Mandamos um link para você criar uma nova senha.
            </p>
          </div>
          <CampoEmail id="a-pedir-email" valor={ana.email} />
          <Button size="lg" className="h-10 w-full" onClick={() => ir("enviado")}>
            Mandar o link
          </Button>
          <p className="text-meta text-muted-foreground">
            Lembrou?{" "}
            <button type="button" onClick={() => ir("entrar")} className={linkDeAcao}>
              Entrar
            </button>
          </p>
        </div>
      )}

      {tela === "enviado" && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <TituloDoEnvelope>Confira o seu e-mail</TituloDoEnvelope>
            <p>
              Se houver um acesso com <strong className="font-semibold">{ana.email}</strong>, o link
              para criar uma nova senha já está lá.
            </p>
            <p className="text-meta text-muted-foreground">
              O link vale por 1 hora e funciona uma vez só. Não achou? Olhe o spam ou{" "}
              <button type="button" onClick={() => ir("pedir")} className={linkDeAcao}>
                mande de novo
              </button>
              .
            </p>
          </div>
          <Button variant="outline" size="lg" className="h-10 w-full" onClick={() => ir("entrar")}>
            Voltar para Entrar
          </Button>
        </div>
      )}

      {tela === "nova-senha" && (
        <div className="flex flex-col gap-6">
          <TituloDoEnvelope>Crie uma nova senha</TituloDoEnvelope>
          <FieldGroup>
            <CampoSenha id="a-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." />
            <CampoSenha id="a-repita" rotulo="Repita a nova senha" />
          </FieldGroup>
          <Nota>Ao salvar, o Gaveta sai de todos os aparelhos em que você estava conectado.</Nota>
          <Button size="lg" className="h-10 w-full" onClick={() => ir("criada")}>
            Salvar a nova senha
          </Button>
        </div>
      )}

      {tela === "criada" && (
        <div className="flex flex-col items-start gap-6">
          <Carimbo
            linhas={["Senha nova", dataDoCarimbo(casa.hoje)]}
            size="lg"
            semente="a-senha-nova"
            className="text-[1.35rem]"
          />
          <div className="flex flex-col gap-2">
            <TituloDoEnvelope>Tudo certo</TituloDoEnvelope>
            <p className="text-muted-foreground">
              Entre com a nova senha. Nos outros aparelhos, o Gaveta pede a senha de novo.
            </p>
          </div>
          <Button size="lg" className="h-10 w-full" onClick={() => ir("entrar")}>
            Entrar
          </Button>
        </div>
      )}

      {tela === "invalido" && (
        <div className="flex flex-col gap-4">
          <TituloDoEnvelope>Este link não vale mais</TituloDoEnvelope>
          <p>Ele vale por 1 hora e funciona uma vez só.</p>
          <p className="text-meta text-muted-foreground">
            Peça outro link: ele chega no e-mail do seu acesso.
          </p>
          <Button size="lg" className="mt-2 h-10 w-full" onClick={() => ir("pedir")}>
            Pedir outro link
          </Button>
        </div>
      )}
    </EnvelopeAberto>
  );
}

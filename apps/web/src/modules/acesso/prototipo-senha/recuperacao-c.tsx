// PROTÓTIPO (ticket #6), variante C, "Tudo na entrada": não há tela de "Esqueci a senha". O
// formulário de entrar troca de modo (o campo da senha some, o e-mail fica), e o resultado
// volta para a entrada como aviso. Do link, só a tela da nova senha, com um campo e o botão
// de mostrar; depois dela, a entrada com o aviso da senha nova.
import { cn } from "cn";
import { Carimbo } from "@/components/carimbo";
import { EnvelopeAberto, linkDoEnvelope, TituloDoEnvelope } from "@/components/envelope-aberto";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { dataCurtaDoCarimbo } from "@/lib/datas";
import { ana, casa, type TelaDaRecuperacao } from "@/modules/acesso/prototipo-senha/dados";
import { CampoEmail, CampoSenha, linkDeAcao, Nota } from "@/modules/acesso/prototipo-senha/pecas";

function Entrada({ tela, ir }: { tela: TelaDaRecuperacao; ir: (tela: TelaDaRecuperacao) => void }) {
  const pedindo = tela === "pedir" || tela === "invalido";
  return (
    <div className="flex flex-col gap-6">
      <TituloDoEnvelope>{pedindo ? "Esqueci a senha" : "Entrar"}</TituloDoEnvelope>
      {tela === "invalido" && (
        <p role="alert" className="text-meta text-destructive">
          O link para criar a nova senha não vale mais: ele venceu ou já foi usado. Peça outro.
        </p>
      )}
      {tela === "criada" && (
        <div role="status" className="flex items-start gap-3 rounded-[0.2rem] bg-muted px-3 py-3">
          <Carimbo
            linhas={["Senha nova", dataCurtaDoCarimbo(casa.hoje)]}
            size="sm"
            semente="c-senha-nova"
            className="shrink-0"
          />
          <p className="text-meta">
            Entre com a nova senha. O Gaveta saiu dos outros aparelhos em que você estava.
          </p>
        </div>
      )}
      <FieldGroup>
        <CampoEmail
          id="c-email"
          valor={tela === "pedir" || tela === "enviado" ? ana.email : undefined}
        />
        <div className={cn(pedindo && "hidden")}>
          <CampoSenha id="c-senha" rotulo="Senha" autoComplete="current-password" />
        </div>
      </FieldGroup>
      {tela === "enviado" && (
        <Nota role="status">
          Se houver um acesso com <strong className="font-semibold">{ana.email}</strong>, mandamos
          um link para criar uma nova senha. Ele vale por 1 hora.
        </Nota>
      )}
      {pedindo ? (
        <div className="flex flex-col gap-3">
          <Button size="lg" className="h-10 w-full" onClick={() => ir("enviado")}>
            Mandar o link para criar uma nova
          </Button>
          <Button variant="ghost" size="lg" className="h-10 w-full" onClick={() => ir("entrar")}>
            Lembrei a senha
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Button size="lg" className="h-10 w-full">
            Entrar
          </Button>
          <Button variant="ghost" size="lg" className="h-10 w-full" onClick={() => ir("pedir")}>
            Esqueci a senha
          </Button>
        </div>
      )}
      {!pedindo && (
        <p className="text-meta text-muted-foreground">
          Ainda não tem acesso? <span className={linkDoEnvelope}>Criar acesso</span>
        </p>
      )}
    </div>
  );
}

export function RecuperacaoC({
  tela,
  ir,
}: {
  tela: TelaDaRecuperacao;
  ir: (tela: TelaDaRecuperacao) => void;
}) {
  return (
    <EnvelopeAberto>
      {tela === "nova-senha" ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <TituloDoEnvelope>Nova senha</TituloDoEnvelope>
            <p className="text-meta text-muted-foreground">para o seu acesso ao Gaveta</p>
          </div>
          <CampoSenha id="c-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." mostrar />
          <p className="text-meta text-muted-foreground">
            Ao salvar, o Gaveta sai de todos os aparelhos, e você entra de novo com a nova senha.
          </p>
          <Button size="lg" className="h-10 w-full" onClick={() => ir("criada")}>
            Salvar a nova senha
          </Button>
          <p className="text-meta text-muted-foreground">
            Não pediu?{" "}
            <button type="button" onClick={() => ir("entrar")} className={linkDeAcao}>
              Voltar para Entrar
            </button>
          </p>
        </div>
      ) : (
        <Entrada tela={tela} ir={ir} />
      )}
    </EnvelopeAberto>
  );
}

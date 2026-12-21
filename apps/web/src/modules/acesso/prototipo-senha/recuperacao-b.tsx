// PROTÓTIPO (ticket #6), variante B, "A carta no pardo": como o link do Convite, o papel
// pardo conta em que passo a pessoa está (o link enviado, carimbado com a validade; a senha
// trocada), e o papel ofício fica só com a ação. Depois da senha criada, o formulário de
// entrar já aparece ali; o link que não vale mais já traz o pedido de outro.
import { Carimbo } from "@/components/carimbo";
import { Datador } from "@/components/datador";
import { linkDoEnvelope } from "@/components/envelope-aberto";
import { Marca } from "@/components/marca";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { dataDoCarimbo } from "@/lib/datas";
import { ana, casa, type TelaDaRecuperacao } from "@/modules/acesso/prototipo-senha/dados";
import { CampoEmail, CampoSenha, linkDeAcao } from "@/modules/acesso/prototipo-senha/pecas";

function Carta({ tela, celular }: { tela: TelaDaRecuperacao; celular?: boolean }) {
  const frase = celular ? "text-[1.2rem] leading-snug font-[680]" : "text-headline";
  switch (tela) {
    case "entrar":
      return celular ? null : (
        <div className="flex flex-col gap-3">
          <p className="text-headline">Os papéis da Casa num só lugar.</p>
          <p className="text-sidebar-foreground/80">
            Notas fiscais, Garantias e Contas, com quem cadastrou e quando, para todos os Membros da
            Casa.
          </p>
        </div>
      );
    case "pedir":
      return (
        <div className="flex flex-col gap-3">
          <p className={frase}>Esqueceu a senha? O Gaveta manda um link para o seu e-mail.</p>
          {!celular && (
            <p className="text-sidebar-foreground/80">
              Pelo link, você cria uma nova senha. Só quem abre o e-mail do acesso consegue.
            </p>
          )}
        </div>
      );
    case "enviado":
      return (
        <div className="flex flex-col items-start gap-4">
          <p className={frase}>Mandamos o link para {ana.email}.</p>
          <Carimbo
            linhas={["Vale por", "1 hora"]}
            size={celular ? "sm" : undefined}
            semente="b-vale-por"
          />
        </div>
      );
    case "nova-senha":
      return (
        <div className="flex flex-col gap-3">
          <p className={frase}>Crie uma nova senha para o seu acesso.</p>
          {!celular && (
            <p className="text-sidebar-foreground/80">
              Ao salvar, o Gaveta sai de todos os aparelhos: entre de novo em cada um com a nova
              senha.
            </p>
          )}
        </div>
      );
    case "criada":
      return (
        <div className="flex flex-col items-start gap-4">
          <p className={frase}>A sua senha foi trocada.</p>
          <Carimbo
            linhas={["Senha nova", dataDoCarimbo(casa.hoje)]}
            size={celular ? "sm" : undefined}
            semente="b-senha-nova"
          />
          {!celular && (
            <p className="text-sidebar-foreground/80">
              O Gaveta saiu de todos os aparelhos em que você estava conectado.
            </p>
          )}
        </div>
      );
    case "invalido":
      return (
        <div className="flex flex-col gap-3">
          <p className={frase}>Este link não vale mais.</p>
          {!celular && (
            <p className="text-sidebar-foreground/80">
              O link vale por 1 hora e funciona uma vez só.
            </p>
          )}
        </div>
      );
  }
}

function Titulo({ titulo, meta }: { titulo: string; meta?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-display max-lg:text-[1.75rem]">{titulo}</h1>
      {meta && <p className="text-meta text-muted-foreground">{meta}</p>}
    </div>
  );
}

function Entrar({ titulo, ir }: { titulo: string; ir: (tela: TelaDaRecuperacao) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <Titulo titulo={titulo} />
      <FieldGroup>
        <CampoEmail id="b-entrar-email" />
        <CampoSenha id="b-entrar-senha" rotulo="Senha" autoComplete="current-password" />
      </FieldGroup>
      <Button size="lg" className="h-10 w-full">
        Entrar
      </Button>
      <div className="flex flex-col gap-1.5 text-meta text-muted-foreground">
        <p>
          Esqueceu a senha?{" "}
          <button type="button" onClick={() => ir("pedir")} className={linkDeAcao}>
            Criar uma nova
          </button>
        </p>
        <p>
          Ainda não tem acesso? <span className={linkDoEnvelope}>Criar acesso</span>
        </p>
      </div>
    </div>
  );
}

function Pedir({ titulo, ir }: { titulo: string; ir: (tela: TelaDaRecuperacao) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <Titulo titulo={titulo} meta="Para o e-mail do seu acesso ao Gaveta." />
      <CampoEmail id="b-pedir-email" />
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
  );
}

export function RecuperacaoB({
  tela,
  ir,
}: {
  tela: TelaDaRecuperacao;
  ir: (tela: TelaDaRecuperacao) => void;
}) {
  const acao = {
    entrar: <Entrar titulo="Entrar" ir={ir} />,
    pedir: <Pedir titulo="Nova senha" ir={ir} />,
    enviado: (
      <div className="flex flex-col gap-6">
        <Titulo titulo="Abra o link no e-mail" />
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          <li>Abra o e-mail “Crie uma nova senha no Gaveta”.</li>
          <li>Toque no link.</li>
          <li>Crie a nova senha.</li>
        </ol>
        <p className="text-meta text-muted-foreground">
          Não chegou em alguns minutos? Olhe o spam ou{" "}
          <button type="button" onClick={() => ir("pedir")} className={linkDeAcao}>
            mande de novo
          </button>
          .
        </p>
        <Button variant="outline" size="lg" className="h-10 w-full" onClick={() => ir("entrar")}>
          Voltar para Entrar
        </Button>
      </div>
    ),
    "nova-senha": (
      <div className="flex flex-col gap-6">
        <Titulo titulo="Nova senha" />
        <CampoSenha id="b-nova" rotulo="Nova senha" descricao="8 caracteres ou mais." mostrar />
        <Button size="lg" className="h-10 w-full" onClick={() => ir("criada")}>
          Salvar a nova senha
        </Button>
      </div>
    ),
    criada: <Entrar titulo="Entre com a nova senha" ir={ir} />,
    invalido: <Pedir titulo="Peça outro link" ir={ir} />,
  }[tela];

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(22rem,5fr)_7fr]">
      <aside className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <Marca />
        <div className="max-w-sm">
          <Carta tela={tela} />
        </div>
        <Datador className="self-start" />
      </aside>
      <header className="flex flex-col gap-4 bg-sidebar px-4 pt-3 pb-5 text-sidebar-foreground empty:pb-0 lg:hidden">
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

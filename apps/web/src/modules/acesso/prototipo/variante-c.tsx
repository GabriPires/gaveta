// PROTÓTIPO (ticket #5), variante C, "Livro de registro": barra parda no topo, com Entrar e
// Criar acesso como abas; o formulário é uma folha de linhas, rótulo à esquerda e campo à
// direita, separadas por fio, como as listas de detalhe. No celular, as linhas vão de borda a
// borda e o botão fica fixo no rodapé, como nas telas de cadastro do app.
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { exemplo, type Tela } from "@/modules/acesso/prototipo/telas";

function Linha({
  id,
  rotulo,
  dica,
  erro,
  children,
}: {
  id: string;
  rotulo: string;
  dica?: string;
  erro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5 px-4 py-3 sm:grid-cols-[8rem_1fr] sm:items-start sm:gap-4 sm:px-5">
      <label htmlFor={id} className="pt-2 text-label text-muted-foreground max-sm:pt-0">
        {rotulo}
      </label>
      <div className="flex flex-col gap-1">
        {children}
        {dica && !erro && <p className="text-meta text-muted-foreground">{dica}</p>}
        {erro && <p className="text-meta text-destructive">{erro}</p>}
      </div>
    </div>
  );
}

function Abas({ ativa }: { ativa: "entrar" | "cadastro" | null }) {
  const aba = (chave: "entrar" | "cadastro", texto: string) => (
    <a
      href={`#${chave}`}
      className={
        ativa === chave
          ? "flex h-14 items-center border-b-[3px] border-sidebar-foreground px-3 font-semibold"
          : "flex h-14 items-center border-b-[3px] border-transparent px-3 text-sidebar-foreground/75"
      }
    >
      {texto}
    </a>
  );
  return (
    <header className="flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground sm:px-10">
      <span className="text-[1.35rem] font-[800] tracking-[0.12em] uppercase font-stretch-condensed">
        Gaveta
      </span>
      {ativa && (
        <nav className="flex">
          {aba("entrar", "Entrar")}
          {aba("cadastro", "Criar acesso")}
        </nav>
      )}
    </header>
  );
}

function Pagina({
  aba,
  titulo,
  meta,
  children,
  acao,
}: {
  aba: "entrar" | "cadastro" | null;
  titulo: string;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  acao?: string;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Abas ativa={aba} />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 py-8 max-sm:pb-28 sm:px-10 sm:py-14">
        <div className="flex flex-col gap-1 px-4 sm:px-0">
          <h1 className="text-display max-sm:text-[1.75rem]">{titulo}</h1>
          {meta && <p className="text-meta text-muted-foreground">{meta}</p>}
        </div>
        {children}
        {acao && (
          <div className="sm:flex sm:justify-end max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:border-t max-sm:bg-card max-sm:p-3">
            <Button size="lg" className="h-10 max-sm:w-full sm:px-6">
              {acao}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

const folha = "divide-y bg-card sm:rounded-[0.2rem] sm:ring-1 sm:ring-border max-sm:border-y";

export function VarianteC({ tela }: { tela: Tela }) {
  if (tela === "entrar")
    return (
      <Pagina aba="entrar" titulo="Entrar" acao="Entrar">
        <form className={folha}>
          <Linha id="c-email" rotulo="E-mail">
            <Input id="c-email" type="email" defaultValue={exemplo.email} />
          </Linha>
          <Linha id="c-senha" rotulo="Senha">
            <Input id="c-senha" type="password" defaultValue="senha-de-teste" />
          </Linha>
        </form>
      </Pagina>
    );
  if (tela === "cadastro" || tela === "convite")
    return (
      <Pagina
        aba="cadastro"
        titulo="Criar acesso"
        meta="O cadastro é só por convite: use o e-mail em que você recebeu o Convite."
        acao="Criar acesso"
      >
        <form className={folha}>
          <Linha id="c-nome" rotulo="Nome">
            <Input id="c-nome" defaultValue={exemplo.nome} />
          </Linha>
          <Linha
            id="c-email2"
            rotulo="E-mail"
            erro={
              tela === "convite"
                ? "Este e-mail não tem Convite. Peça um a quem administra a sua Casa."
                : undefined
            }
          >
            <Input
              id="c-email2"
              type="email"
              defaultValue={exemplo.email}
              aria-invalid={tela === "convite" || undefined}
            />
          </Linha>
          <Linha id="c-senha2" rotulo="Senha" dica="8 caracteres ou mais.">
            <Input id="c-senha2" type="password" defaultValue="senha-de-teste" />
          </Linha>
        </form>
      </Pagina>
    );
  if (tela === "enviado")
    return (
      <Pagina aba={null} titulo="Confirme o seu e-mail" meta="O link vale por 24 horas.">
        <div className={folha}>
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4 sm:px-5">
            <span className="text-label text-muted-foreground">Enviado para</span>
            <span className="font-semibold">{exemplo.email}</span>
          </div>
          <p className="px-4 py-3 text-meta text-muted-foreground sm:px-5">
            Abra o e-mail e toque no link para terminar o cadastro. Não chegou? Veja a caixa de
            spam, ou entre com o seu e-mail e a sua senha para receber outro.
          </p>
        </div>
      </Pagina>
    );
  if (tela === "confirmado")
    return (
      <Pagina aba={null} titulo="Acesso pronto" acao="Abrir o Gaveta">
        <div className={`${folha} relative`}>
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4 sm:px-5">
            <span className="text-label text-muted-foreground">Nome</span>
            <span>{exemplo.nome}</span>
          </div>
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4 sm:px-5">
            <span className="text-label text-muted-foreground">E-mail</span>
            <span>{exemplo.email}</span>
          </div>
          <span
            className="carimbo absolute top-1/2 right-4 -translate-y-1/2 sm:right-8"
            data-size="lg"
            style={{ fontSize: "1.2rem" }}
          >
            <span>Confirmado</span>
            <span className="text-[0.84em] font-[660]">{exemplo.hoje}</span>
          </span>
        </div>
      </Pagina>
    );
  return (
    <Pagina
      aba={null}
      titulo="Este link não vale mais"
      meta="Ele venceu ou já foi usado. Entre com o seu e-mail e a sua senha: se o e-mail ainda não estiver confirmado, o Gaveta manda um link novo."
      acao="Entrar"
    />
  );
}

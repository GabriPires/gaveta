// PROTÓTIPO (ticket #5), variante A, "Envelope aberto": a casca parda ocupa metade da tela no
// desktop; o formulário fica no papel ofício. No celular, a casca vira o cabeçalho pardo.
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { exemplo, type Tela } from "@/modules/acesso/prototipo/telas";

function Marca() {
  return (
    <span className="text-[1.35rem] font-[800] tracking-[0.12em] uppercase font-stretch-condensed">
      Gaveta
    </span>
  );
}

function Conteudo({ tela }: { tela: Tela }) {
  if (tela === "entrar")
    return (
      <form className="flex flex-col gap-6">
        <h1 className="text-display max-lg:text-[1.75rem]">Entrar</h1>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="a-email">E-mail</FieldLabel>
            <Input id="a-email" type="email" defaultValue={exemplo.email} className="h-10" />
          </Field>
          <Field>
            <FieldLabel htmlFor="a-senha">Senha</FieldLabel>
            <Input id="a-senha" type="password" defaultValue="senha-de-teste" className="h-10" />
          </Field>
        </FieldGroup>
        <Button size="lg" className="h-10 w-full">
          Entrar
        </Button>
        <p className="text-meta text-muted-foreground">
          Ainda não tem acesso?{" "}
          <a href="#c" className="font-medium text-primary underline-offset-4 hover:underline">
            Criar acesso
          </a>
        </p>
      </form>
    );
  if (tela === "cadastro" || tela === "convite")
    return (
      <form className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Criar acesso</h1>
          <p className="text-meta text-muted-foreground">
            O cadastro é só por convite. Use o e-mail em que você recebeu o Convite.
          </p>
        </div>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="a-nome">Nome</FieldLabel>
            <Input id="a-nome" defaultValue={exemplo.nome} className="h-10" />
          </Field>
          <Field data-invalid={tela === "convite" || undefined}>
            <FieldLabel htmlFor="a-email2">E-mail</FieldLabel>
            <Input
              id="a-email2"
              type="email"
              defaultValue={exemplo.email}
              aria-invalid={tela === "convite" || undefined}
              className="h-10"
            />
            {tela === "convite" && (
              <FieldError>
                Este e-mail não tem Convite. O cadastro no Gaveta é só por convite: peça um a quem
                administra a sua Casa.
              </FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="a-senha2">Senha</FieldLabel>
            <Input id="a-senha2" type="password" defaultValue="senha-de-teste" className="h-10" />
            <FieldDescription>8 caracteres ou mais.</FieldDescription>
          </Field>
        </FieldGroup>
        <Button size="lg" className="h-10 w-full">
          Criar acesso
        </Button>
        <p className="text-meta text-muted-foreground">
          Já tem acesso?{" "}
          <a href="#e" className="font-medium text-primary underline-offset-4 hover:underline">
            Entrar
          </a>
        </p>
      </form>
    );
  if (tela === "enviado")
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-display max-lg:text-[1.75rem]">Confirme o seu e-mail</h1>
        <p>
          Enviamos um link para <strong className="font-semibold">{exemplo.email}</strong>. Abra o
          e-mail e toque no link para terminar o cadastro.
        </p>
        <p className="text-meta text-muted-foreground">
          O link vale por 24 horas. Não chegou? Veja a caixa de spam, ou entre com o seu e-mail e a
          sua senha para receber outro.
        </p>
      </div>
    );
  if (tela === "confirmado")
    return (
      <div className="flex flex-col items-start gap-6">
        <span className="carimbo" data-size="lg" style={{ fontSize: "1.35rem" }}>
          <span>E-mail confirmado</span>
          <span className="text-[0.84em] font-[660]">{exemplo.hoje}</span>
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-display max-lg:text-[1.75rem]">
            Tudo certo, {exemplo.nome.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground">O seu acesso ao Gaveta está pronto.</p>
        </div>
        <Button size="lg" className="h-10 w-full">
          Abrir o Gaveta
        </Button>
      </div>
    );
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-display max-lg:text-[1.75rem]">Este link não vale mais</h1>
      <p>Ele venceu ou já foi usado.</p>
      <p className="text-meta text-muted-foreground">
        Entre com o seu e-mail e a sua senha: se o e-mail ainda não estiver confirmado, o Gaveta
        manda um link novo.
      </p>
      <Button size="lg" className="mt-2 h-10 w-full">
        Entrar
      </Button>
    </div>
  );
}

export function VarianteA({ tela }: { tela: Tela }) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(22rem,5fr)_7fr]">
      {/* Desktop: a casca parda, metade da tela. */}
      <aside className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <Marca />
        <div className="flex max-w-sm flex-col gap-3">
          <p className="text-headline">Os papéis da Casa num só lugar.</p>
          <p className="text-sidebar-foreground/80">
            Notas fiscais, Garantias e Contas, com quem cadastrou e quando, para todos os Membros da
            Casa.
          </p>
        </div>
        <span className="carimbo self-start" data-size="sm">
          {exemplo.hoje}
        </span>
      </aside>
      {/* Celular: o cabeçalho pardo do app. */}
      <header className="flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground lg:hidden">
        <Marca />
        <span className="carimbo" data-size="sm">
          {exemplo.hoje}
        </span>
      </header>
      <main className="flex items-start justify-center px-4 py-8 lg:items-center lg:px-10">
        <div className="w-full max-w-sm">
          <Conteudo tela={tela} />
        </div>
      </main>
    </div>
  );
}

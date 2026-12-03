// PROTÓTIPO (ticket #5), variante B, "Ficha": uma folha só, no centro do papel ofício, com a
// marca no topo da folha e a troca entre entrar e criar acesso no pé, atrás de um fio. Sem
// pardo: a casca só aparece depois da entrada. No celular, a folha vai de borda a borda.
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { exemplo, type Tela } from "@/modules/acesso/prototipo/telas";

function Folha({
  titulo,
  descricao,
  children,
  pe,
}: {
  titulo: string;
  descricao?: React.ReactNode;
  children: React.ReactNode;
  pe?: React.ReactNode;
}) {
  return (
    <div className="w-full bg-card max-sm:min-h-svh sm:max-w-[25rem] sm:rounded-[0.2rem] sm:ring-1 sm:ring-border">
      <div className="flex flex-col gap-6 px-5 pt-6 pb-6 sm:px-8 sm:pt-8">
        <span className="text-[1.1rem] font-[800] tracking-[0.12em] text-muted-foreground uppercase font-stretch-condensed">
          Gaveta
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-headline">{titulo}</h1>
          {descricao && <p className="text-meta text-muted-foreground">{descricao}</p>}
        </div>
        {children}
      </div>
      {pe && <p className="border-t px-5 py-4 text-meta text-muted-foreground sm:px-8">{pe}</p>}
    </div>
  );
}

const link = "font-medium text-primary underline-offset-4 hover:underline";

function Conteudo({ tela }: { tela: Tela }) {
  if (tela === "entrar")
    return (
      <Folha
        titulo="Entrar no Gaveta"
        pe={
          <>
            Ainda não tem acesso?{" "}
            <a href="#c" className={link}>
              Criar acesso
            </a>
          </>
        }
      >
        <form className="flex flex-col gap-5">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="b-email">E-mail</FieldLabel>
              <Input id="b-email" type="email" defaultValue={exemplo.email} />
            </Field>
            <Field>
              <FieldLabel htmlFor="b-senha">Senha</FieldLabel>
              <Input id="b-senha" type="password" defaultValue="senha-de-teste" />
            </Field>
          </FieldGroup>
          <Button className="w-full">Entrar</Button>
        </form>
      </Folha>
    );
  if (tela === "cadastro" || tela === "convite")
    return (
      <Folha
        titulo="Criar acesso"
        descricao="Só por convite: use o e-mail em que você recebeu o Convite."
        pe={
          <>
            Já tem acesso?{" "}
            <a href="#e" className={link}>
              Entrar
            </a>
          </>
        }
      >
        <form className="flex flex-col gap-5">
          {tela === "convite" && (
            <div className="rounded-[0.2rem] border-l-[3px] border-destructive bg-muted px-3 py-2.5 text-meta">
              <p className="font-semibold text-destructive">
                O cadastro no Gaveta é só por convite.
              </p>
              <p className="text-muted-foreground">
                {exemplo.email} não recebeu um Convite. Peça um a quem administra a sua Casa.
              </p>
            </div>
          )}
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="b-nome">Nome</FieldLabel>
              <Input id="b-nome" defaultValue={exemplo.nome} />
            </Field>
            <Field data-invalid={tela === "convite" || undefined}>
              <FieldLabel htmlFor="b-email2">E-mail</FieldLabel>
              <Input
                id="b-email2"
                type="email"
                defaultValue={exemplo.email}
                aria-invalid={tela === "convite" || undefined}
              />
              {tela === "convite" && <FieldError className="sr-only">Sem Convite.</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="b-senha2">Senha</FieldLabel>
              <Input id="b-senha2" type="password" defaultValue="senha-de-teste" />
              <FieldDescription>8 caracteres ou mais.</FieldDescription>
            </Field>
          </FieldGroup>
          <Button className="w-full">Criar acesso</Button>
        </form>
      </Folha>
    );
  if (tela === "enviado")
    return (
      <Folha
        titulo="Confirme o seu e-mail"
        pe={
          <>
            Não chegou? Veja a caixa de spam, ou{" "}
            <a href="#e" className={link}>
              entre
            </a>{" "}
            para receber outro link.
          </>
        }
      >
        <p>
          Enviamos um link para <strong className="font-semibold">{exemplo.email}</strong>. Abra o
          e-mail e toque no link para terminar o cadastro. Ele vale por 24 horas.
        </p>
      </Folha>
    );
  if (tela === "confirmado")
    return (
      <Folha titulo={`E-mail confirmado, ${exemplo.nome.split(" ")[0]}`}>
        <div className="flex justify-center py-2">
          <span className="carimbo">
            <span>Confirmado</span>
            <span className="text-[0.84em] font-[660]">{exemplo.hoje}</span>
          </span>
        </div>
        <Button className="w-full">Abrir o Gaveta</Button>
      </Folha>
    );
  return (
    <Folha
      titulo="Este link não vale mais"
      descricao="Ele venceu ou já foi usado."
      pe="Se o e-mail ainda não estiver confirmado, o Gaveta manda um link novo quando você entra."
    >
      <Button className="w-full">Entrar</Button>
    </Folha>
  );
}

export function VarianteB({ tela }: { tela: Tela }) {
  return (
    <main className="flex min-h-svh items-start justify-center bg-background sm:items-center sm:p-6">
      <Conteudo tela={tela} />
    </main>
  );
}

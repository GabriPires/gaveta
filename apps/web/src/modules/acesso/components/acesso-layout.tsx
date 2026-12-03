import { Datador } from "@/components/datador";

function Marca() {
  return (
    <span className="text-[1.35rem] font-[800] tracking-[0.12em] uppercase font-stretch-condensed">
      Gaveta
    </span>
  );
}

/**
 * A casca das telas de acesso, fora da sessão ("Envelope aberto", escolhida no
 * ticket #5): no desktop, o papel pardo ocupa a metade esquerda; no celular, ele
 * vira o cabeçalho do app. O conteúdo fica no papel ofício.
 */
export function AcessoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(22rem,5fr)_7fr]">
      <aside className="hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <Marca />
        <div className="flex max-w-sm flex-col gap-3">
          <p className="text-headline">Os papéis da Casa num só lugar.</p>
          <p className="text-sidebar-foreground/80">
            Notas fiscais, Garantias e Contas, com quem cadastrou e quando, para todos os Membros da
            Casa.
          </p>
        </div>
        <Datador className="self-start" />
      </aside>
      <header className="flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground lg:hidden">
        <Marca />
        <Datador />
      </header>
      <main className="flex items-start justify-center px-4 py-8 lg:items-center lg:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}

/** O título de uma tela de acesso. */
export function AcessoTitulo({ children }: { children: React.ReactNode }) {
  return <h1 className="text-display max-lg:text-[1.75rem]">{children}</h1>;
}

export const linkDoAcesso = "font-medium text-primary underline-offset-4 hover:underline";

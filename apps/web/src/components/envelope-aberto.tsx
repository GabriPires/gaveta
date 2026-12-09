import { Datador } from "@/components/datador";
import { Marca } from "@/components/marca";

/**
 * A casca das telas fora de uma Casa ("Envelope aberto", escolhida no ticket
 * #5): as de acesso, a de criar Casa e a do link do Convite. No desktop, o papel
 * pardo ocupa a metade esquerda; no celular, ele vira o cabeçalho do app. O
 * conteúdo fica no papel ofício.
 *
 * A `carta` toma o lugar da frase sobre o Gaveta (a variante B do ticket #8, "A
 * carta no pardo"): no desktop, no meio do pardo; no celular, o cabeçalho cresce
 * para levá-la.
 */
export function EnvelopeAberto({
  children,
  carta,
}: {
  children: React.ReactNode;
  carta?: React.ReactNode;
}) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(22rem,5fr)_7fr]">
      <header className="flex flex-col bg-sidebar px-4 text-sidebar-foreground lg:min-h-svh lg:justify-between lg:p-10">
        <div className="flex h-14 items-center justify-between lg:h-auto">
          <Marca />
          <Datador className="lg:hidden" />
        </div>
        {carta ? (
          <div className="pb-5 lg:max-w-sm lg:pb-0">{carta}</div>
        ) : (
          <div className="hidden max-w-sm flex-col gap-3 lg:flex">
            <p className="text-headline">Os papéis da Casa num só lugar.</p>
            <p className="text-sidebar-foreground/80">
              Notas fiscais, Garantias e Contas, com quem cadastrou e quando, para todos os Membros
              da Casa.
            </p>
          </div>
        )}
        <div className="hidden lg:block">
          <Datador />
        </div>
      </header>
      <main className="flex items-start justify-center px-4 py-8 lg:items-center lg:px-10">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}

/** O título de uma tela no Envelope aberto. */
export function TituloDoEnvelope({ children }: { children: React.ReactNode }) {
  return <h1 className="text-display max-lg:text-[1.75rem]">{children}</h1>;
}

export const linkDoEnvelope = "font-medium text-primary underline-offset-4 hover:underline";

import { cn } from "cn";
import { useId } from "react";

/**
 * Um assunto de uma tela de ajustes (as Preferências, a Casa): separado por
 * fio, com o título e o que ele faz à esquerda e o conteúdo à direita. No
 * celular, uma coluna só (DESIGN.md).
 */
export function Secao({
  titulo,
  descricao,
  larga,
  children,
}: {
  titulo: string;
  descricao: string;
  /** Para uma lista, mais larga que um formulário. */
  larga?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "grid gap-4 border-t pt-6 lg:gap-10",
        larga ? "lg:grid-cols-[16rem_minmax(0,44rem)]" : "lg:grid-cols-[16rem_minmax(0,26rem)]",
      )}
    >
      <div className="flex flex-col gap-1.5">
        <h2 id={id} className="text-title">
          {titulo}
        </h2>
        <p className="text-meta text-muted-foreground">{descricao}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

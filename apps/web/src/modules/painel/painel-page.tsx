import type { Casa } from "@gaveta/shared";
import { Carimbo } from "@/components/carimbo";
import { dataDoCarimbo } from "@/components/datador";

/**
 * O Painel da Casa. Por enquanto, o título, a Casa e o carimbo do "hoje" dela:
 * as Pendências chegam com as Contas e as Garantias.
 */
export function PainelPage({ casa }: { casa: Casa }) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Painel</h1>
          <p className="text-meta text-muted-foreground">{casa.nome}</p>
        </div>
        {/* No celular, o datador do cabeçalho já mostra o dia. */}
        <div className="hidden lg:block">
          <Carimbo linhas={["Hoje", dataDoCarimbo(casa.hoje)]} />
        </div>
      </div>
      <p className="max-w-prose rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
        As Pendências da Casa aparecem aqui quando houver Contas e Garantias cadastradas.
      </p>
    </div>
  );
}

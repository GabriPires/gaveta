import { cn } from "cn";
import { Trash2Icon } from "lucide-react";
import { SelectDoComodo } from "@/components/select-do-comodo";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { reais } from "@/lib/dinheiro";
import {
  type BensNoFormularioProps,
  type CampoDoBem,
  propsDoCampo,
} from "@/modules/compras/components/bens-no-formulario";
import { useSomaDosBens } from "@/modules/compras/components/soma-dos-bens";

/**
 * Os Bens da Compra no desktop: uma tabela que se preenche linha a linha, com a
 * soma no pé, como num livro-caixa.
 */
export function TabelaDosBens(props: BensNoFormularioProps) {
  const { form, linhas, comodos, onTirar } = props;
  const { soma, doTotal, semValor } = useSomaDosBens(form);
  const celula = (
    indice: number,
    nome: Exclude<CampoDoBem, "comodoId">,
    rotulo: string,
    { className, ...doInput }: React.ComponentProps<"input"> = {},
  ) => {
    const { campo, texto, erro } = propsDoCampo(props, indice, nome);
    return (
      <td className="px-1.5 py-2 first:pl-4">
        <Input
          aria-label={rotulo}
          {...doInput}
          {...texto}
          {...campo}
          className={cn("h-10", className)}
        />
        <FieldError className="mt-1" {...erro} />
      </td>
    );
  };

  return (
    <div className="overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-border">
      <table className="w-full table-fixed text-left">
        <thead className="border-b text-label text-muted-foreground">
          <tr className="*:px-1.5 *:py-2.5 *:font-[560]">
            <th className="w-[21%] pl-4!">Bem</th>
            <th>Marca</th>
            <th>Modelo</th>
            <th className="w-[15%]">Número de série</th>
            <th className="w-[19%]">Cômodo</th>
            <th className="w-[14%] text-right">Valor (R$)</th>
            <th className="w-14">
              <span className="sr-only">Tirar</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha, i) => {
            const n = i + 1;
            const comodo = propsDoCampo(props, i, "comodoId");
            return (
              <tr key={linha.id} className="border-b align-top last:border-0">
                {celula(i, "nome", `Nome do Bem ${n}`, { placeholder: "Geladeira, sofá…" })}
                {celula(i, "marca", `Marca do Bem ${n}`)}
                {celula(i, "modelo", `Modelo do Bem ${n}`)}
                {celula(i, "numeroDeSerie", `Número de série do Bem ${n}`)}
                <td className="px-1.5 py-2">
                  <SelectDoComodo
                    aria-label={`Cômodo do Bem ${n}`}
                    comodos={comodos}
                    {...comodo.campo}
                  />
                  <FieldError className="mt-1" {...comodo.erro} />
                </td>
                {celula(i, "valor", `Valor do Bem ${n} (R$)`, {
                  inputMode: "decimal",
                  placeholder: "opcional",
                  className: "text-right",
                })}
                <td className="py-2 pr-2 text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10"
                    aria-label={`Tirar o Bem ${n}`}
                    disabled={linhas.length === 1}
                    onClick={() => onTirar(i)}
                  >
                    <Trash2Icon />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-[3px] border-double border-foreground/25">
            <td colSpan={5} className="py-3 pr-1.5 pl-4 text-meta text-muted-foreground">
              Soma dos Bens{doTotal}
              {semValor}
            </td>
            <td className="px-1.5 py-3 text-right font-[700] whitespace-nowrap">{reais(soma)}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

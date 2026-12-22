import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { SelectDoComodo } from "@/components/select-do-comodo";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { marcaEModelo } from "@/modules/bens/campos-do-bem";
import {
  type BensNoFormularioProps,
  propsDoCampo,
} from "@/modules/compras/components/bens-no-formulario";

/** Os campos que ficam recolhidos na linha do Bem. */
const recolhidos = ["comodoId", "numeroDeSerie", "marca", "modelo"] as const;

function LinhaDoCupom({ indice, ...props }: BensNoFormularioProps & { indice: number }) {
  const { form, linhas, comodos, onTirar } = props;
  const [aberta, setAberta] = useState(false);
  const n = indice + 1;
  const doBem = <span className="sr-only"> do Bem {n}</span>;
  const erros = form.formState.errors.bens?.[indice];
  // O que há para corrigir não pode ficar escondido.
  const mostrando = aberta || recolhidos.some((campo) => erros?.[campo]);
  const nome = propsDoCampo(props, indice, "nome");
  const valor = propsDoCampo(props, indice, "valor");
  const comodo = propsDoCampo(props, indice, "comodoId");

  const bem = form.getValues(`bens.${indice}`);
  const resumo = [
    comodos.find(({ id }) => id === bem.comodoId)?.nome,
    marcaEModelo(bem),
    bem.numeroDeSerie,
  ]
    .filter(Boolean)
    .join(" · ");

  const campo = (qual: "numeroDeSerie" | "marca" | "modelo", rotulo: string) => {
    const doCampo = propsDoCampo(props, indice, qual);
    return (
      <Field data-invalid={doCampo.campo["aria-invalid"]}>
        <FieldLabel htmlFor={doCampo.campo.id}>
          <span>
            {rotulo}
            {doBem}
          </span>
        </FieldLabel>
        <Input className="h-10" {...doCampo.texto} {...doCampo.campo} />
        <FieldError {...doCampo.erro} />
      </Field>
    );
  };

  return (
    <li className="flex flex-col border-b border-dashed py-3">
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-2">
        <div>
          <Input
            aria-label={`Nome do Bem ${n}`}
            placeholder="Bem"
            className="h-10 font-[620] placeholder:font-normal"
            {...nome.texto}
            {...nome.campo}
          />
          <FieldError className="mt-1" {...nome.erro} />
        </div>
        <div>
          <Input
            aria-label={`Valor do Bem ${n} (R$)`}
            placeholder="valor"
            inputMode="decimal"
            className="h-10 text-right"
            {...valor.texto}
            {...valor.campo}
          />
          <FieldError className="mt-1" {...valor.erro} />
        </div>
      </div>
      <button
        type="button"
        aria-expanded={mostrando}
        onClick={() => setAberta(!mostrando)}
        className="flex min-h-touch-target min-w-0 items-center gap-1 rounded-sm text-left text-meta text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ChevronDownIcon
          className={cn("size-4 shrink-0 transition-transform", mostrando && "rotate-180")}
        />
        <span className="truncate">{resumo || "Cômodo, marca, modelo e série"}</span>
        {doBem}
      </button>
      {mostrando && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-1 pb-2">
          <Field data-invalid={comodo.campo["aria-invalid"]}>
            <FieldLabel htmlFor={comodo.campo.id}>
              <span>Cômodo{doBem}</span>
            </FieldLabel>
            <SelectDoComodo comodos={comodos} {...comodo.campo} />
            <FieldError {...comodo.erro} />
          </Field>
          {campo("numeroDeSerie", "Número de série")}
          {campo("marca", "Marca")}
          {campo("modelo", "Modelo")}
          {linhas.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              className="col-span-2 justify-self-start text-destructive"
              onClick={() => onTirar(indice)}
            >
              <span>
                Tirar da Compra<span className="sr-only">: Bem {n}</span>
              </span>
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

/**
 * Os Bens da Compra no celular, como as linhas de um cupom: o nome e o valor à
 * vista, e o resto de cada Bem recolhido na linha dele, para quando der.
 */
export function CupomDosBens(props: BensNoFormularioProps) {
  return (
    <ul className="border-t border-dashed">
      {props.linhas.map((linha, i) => (
        <LinhaDoCupom key={linha.id} indice={i} {...props} />
      ))}
    </ul>
  );
}

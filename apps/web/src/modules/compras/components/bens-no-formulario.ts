import type { Comodo } from "@gaveta/shared";
import type { FieldArrayWithId } from "react-hook-form";
import type { CamposDaCompra, FormularioDaCompraAberto } from "@/modules/compras/campos-da-compra";

export type CampoDoBem = Exclude<keyof CamposDaCompra["bens"][number], "bemId">;

/** O que a tabela (desktop) e o cupom (celular) recebem para preencher os Bens da Compra. */
export interface BensNoFormularioProps {
  form: FormularioDaCompraAberto;
  linhas: FieldArrayWithId<CamposDaCompra, "bens">[];
  comodos: Comodo[];
  onTirar: (indice: number) => void;
  /** Enter num campo do Bem: a pessoa terminou este e quer o próximo. */
  onProximo: (indice: number) => void;
}

/** As props do campo de um Bem, e as da mensagem de erro que o descreve. */
export function propsDoCampo(
  { form, onProximo }: Pick<BensNoFormularioProps, "form" | "onProximo">,
  indice: number,
  nome: CampoDoBem,
) {
  const erro = form.formState.errors.bens?.[indice]?.[nome];
  const id = `bens-${indice}-${nome}`;
  return {
    campo: {
      id,
      "aria-invalid": erro ? true : undefined,
      "aria-describedby": erro ? `${id}-erro` : undefined,
      ...form.register(`bens.${indice}.${nome}`),
    },
    texto: {
      autoComplete: "off",
      enterKeyHint: "next" as const,
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        onProximo(indice);
      },
    },
    erro: { id: `${id}-erro`, errors: [erro] },
  };
}

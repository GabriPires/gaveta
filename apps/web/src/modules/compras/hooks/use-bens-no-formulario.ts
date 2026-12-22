import { type BemDaCompra, bemMudou, type Compra, type EdicaoDaCompra } from "@gaveta/shared";
import { useState } from "react";
import { useFieldArray } from "react-hook-form";
import { mensagemDaFalha } from "@/lib/falhas";
import { camposDoBem } from "@/modules/bens/campos-do-bem";
import {
  type CompraPreenchida,
  camposDosBens,
  type FormularioDaCompraAberto,
} from "@/modules/compras/campos-da-compra";
import { useBuscarCompra } from "@/modules/compras/hooks/use-compras";

const emLista = new Intl.ListFormat("pt-BR");

/** Os nomes numa frase: "Fogão, Coifa e Geladeira". */
export const nomesDosBens = (bens: { nome: string }[]) =>
  emLista.format(bens.map(({ nome }) => nome));

/**
 * Os Bens enquanto a Compra é cadastrada ou, com `compra`, editada. Outro Membro
 * pode mexer neles com o formulário aberto: por isso ele guarda como cada um
 * estava quando apareceu na tela, e salva só o que a pessoa mudou.
 */
export function useBensNoFormulario({
  form,
  casaId,
  compra,
  comodoInicial,
}: {
  form: FormularioDaCompraAberto;
  casaId: string;
  compra?: Compra;
  /** O Cômodo com que cada Bem novo começa. */
  comodoInicial: string | null;
}) {
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "bens",
  });
  const buscarCompra = useBuscarCompra(casaId);
  /** Como os Bens da Compra estavam quando entraram na lista. A Compra pode ser buscada de novo. */
  const [comoEstavam, setComoEstavam] = useState<BemDaCompra[]>(compra?.bens ?? []);
  /** Os Bens da Compra tirados da lista, que saem da Casa quando ela for salva. */
  const [tirados, setTirados] = useState<{ id: string; nome: string }[]>([]);

  const acrescentar = () =>
    append(camposDoBem(undefined, comodoInicial), { focusName: `bens.${fields.length}.nome` });

  const tirar = (indice: number) => {
    const { bemId: id, nome } = form.getValues(`bens.${indice}`);
    if (id) setTirados((antes) => [...antes, { id, nome }]);
    remove(indice);
  };

  /** Os Bens novos, os que mudaram e os tirados. O que a pessoa não mexeu fica de fora. */
  const paraSalvar = (
    preenchidos: CompraPreenchida["bens"],
  ): Pick<EdicaoDaCompra, "bens" | "bensExcluidos"> => ({
    bens: preenchidos
      .filter(({ bemId, ...dados }) => {
        const antes = comoEstavam.find(({ id }) => id === bemId);
        return !antes || bemMudou(antes, dados);
      })
      .map(({ bemId, ...dados }) => ({ ...dados, id: bemId })),
    bensExcluidos: tirados.map(({ id }) => id),
  });

  /**
   * Põe a lista em dia depois de uma recusa, porque outro Membro excluiu Bens
   * desta Compra, e devolve o que dizer. O que a pessoa digitou nos outros fica.
   */
  const porEmDia = async (compraId: string): Promise<string> => {
    const atual = await buscarCompra(compraId);
    const naLista = form.getValues("bens");
    const existe = ({ bemId }: { bemId?: string }) =>
      !bemId || atual?.bens.some(({ id }) => id === bemId);
    const ausentes = naLista.filter((bem) => !existe(bem));
    if (!atual || ausentes.length === 0) return mensagemDaFalha("DESCONHECIDO", "salvar a Compra");

    const ficam = naLista.filter(existe);
    const foraDaLista = atual.bens.filter(({ id }) => !naLista.some(({ bemId }) => bemId === id));
    const foiTirado = ({ id }: BemDaCompra) => tirados.some((tirado) => tirado.id === id);
    const chegaram = foraDaLista.filter((bem) => !foiTirado(bem));
    // Sem nenhum outro Bem, a Compra não pode perder os que a pessoa tirou.
    const voltam = ficam.length + chegaram.length === 0 ? foraDaLista : [];
    const entram = [...chegaram, ...voltam];
    replace([...ficam, ...camposDosBens(entram)]);
    setComoEstavam((antes) => [...antes, ...entram]);
    if (voltam.length > 0) setTirados([]);
    return [
      `Outro Membro excluiu ${nomesDosBens(ausentes)} desta Compra.`,
      voltam.length > 0 &&
        `Como toda Compra tem pelo menos um Bem, a lista traz de volta ${nomesDosBens(voltam)}.`,
      "Confira os Bens e salve de novo.",
    ]
      .filter(Boolean)
      .join(" ");
  };

  return { linhas: fields, tirados, acrescentar, tirar, paraSalvar, porEmDia };
}

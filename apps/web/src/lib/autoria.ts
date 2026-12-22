import type { Autoria } from "@gaveta/shared";
import { instanteDeQuemVe } from "@/lib/datas";

/**
 * A autoria de um registro em frases, no relógio de quem vê (ADR 0013): quem
 * criou e, quando houve alteração, quem alterou por último. `criado` é o verbo
 * da criação do registro: um Bem é "Cadastrado", um Cômodo é "Criado". Os dois
 * verbos concordam com o registro: uma Compra é "Cadastrada" e "Alterada".
 */
export function frasesDaAutoria(autoria: Autoria, criado: string, alterado = "Alterado"): string[] {
  const frases = [
    `${criado} por ${autoria.criadoPor.nome} em ${instanteDeQuemVe(autoria.criadoEm)}.`,
  ];
  if (autoria.alteradoEm !== autoria.criadoEm) {
    frases.push(
      `${alterado} por ${autoria.alteradoPor.nome} em ${instanteDeQuemVe(autoria.alteradoEm)}.`,
    );
  }
  return frases;
}

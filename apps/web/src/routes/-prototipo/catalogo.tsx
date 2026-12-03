// PROTÓTIPO (ticket #4): as telas de cada direção, para a rota e a galeria.
import type { ComponentType } from "react";
import { BemCarimbo } from "./carimbo/bem";
import { CompraCarimbo } from "./carimbo/compra";
import { ContasCarimbo } from "./carimbo/contas";
import { PainelCarimbo } from "./carimbo/painel";
import { BemEtiqueta } from "./etiqueta/bem";
import { CompraEtiqueta } from "./etiqueta/compra";
import { ContasEtiqueta } from "./etiqueta/contas";
import { PainelEtiqueta } from "./etiqueta/painel";

export const telas = [
  { id: "painel", nome: "Painel de Pendências" },
  { id: "bem", nome: "Detalhe do Bem" },
  { id: "compra", nome: "Nova Compra" },
  { id: "contas", nome: "Contas do mês" },
] as const;

export const direcoes = [
  { id: "carimbo", letra: "A", nome: "Carimbo" },
  { id: "etiqueta", letra: "B", nome: "Etiqueta" },
] as const;

export type TelaId = (typeof telas)[number]["id"];
export type DirecaoId = (typeof direcoes)[number]["id"];

export const componentes: Record<DirecaoId, Record<TelaId, ComponentType>> = {
  carimbo: {
    painel: PainelCarimbo,
    bem: BemCarimbo,
    compra: CompraCarimbo,
    contas: ContasCarimbo,
  },
  etiqueta: {
    painel: PainelEtiqueta,
    bem: BemEtiqueta,
    compra: CompraEtiqueta,
    contas: ContasEtiqueta,
  },
};

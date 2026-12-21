// PROTÓTIPO (ticket #10): os Bens e os Cômodos em memória, para as variantes cadastrarem,
// editarem, excluírem e montarem os Cômodos sem API.
import { useState } from "react";
import {
  type BemFicticio,
  bensFicticios,
  type ComodoFicticio,
  comodosFicticios,
  type DadosDoBemFicticio,
  membro,
  type TelaDosBens,
} from "@/modules/bens/prototipo-bens/dados";

const porNome = new Intl.Collator("pt-BR", { sensitivity: "base" });
const chave = (nome: string) => nome.trim().toLocaleLowerCase("pt-BR");

/** "todos", o id de um Cômodo, ou "nenhum" para os Bens sem Cômodo. */
export type FiltroDeComodo = string;

export function useBensFicticios(tela: TelaDosBens) {
  const vazia = tela === "vazia";
  const [bens, setBens] = useState<BemFicticio[]>(vazia ? [] : bensFicticios);
  const [comodos, setComodos] = useState<ComodoFicticio[]>(vazia ? [] : comodosFicticios);
  const [aviso, setAviso] = useState<string | null>(null);

  const comodosEmOrdem = comodos.toSorted((a, b) => porNome.compare(a.nome, b.nome));
  const bensEmOrdem = bens.toSorted((a, b) => porNome.compare(a.nome, b.nome));
  const comodoDe = (bem: { comodoId: string | null }) =>
    comodos.find((c) => c.id === bem.comodoId) ?? null;
  const doFiltro = (filtro: FiltroDeComodo) =>
    bensEmOrdem.filter((bem) =>
      filtro === "todos"
        ? true
        : filtro === "nenhum"
          ? bem.comodoId === null
          : bem.comodoId === filtro,
    );
  const quantos = (comodoId: string | null) => bens.filter((b) => b.comodoId === comodoId).length;

  const agora = () => new Date().toISOString();

  const cadastrar = (dados: DadosDoBemFicticio) => {
    const em = agora();
    const bem: BemFicticio = {
      ...dados,
      id: crypto.randomUUID(),
      autoria: { criadoPor: membro.nome, criadoEm: em, alteradoPor: membro.nome, alteradoEm: em },
    };
    setBens((atuais) => [...atuais, bem]);
    setAviso(`${bem.nome} cadastrado.`);
    return bem;
  };
  const editar = (id: string, dados: DadosDoBemFicticio) => {
    setBens((atuais) =>
      atuais.map((b) =>
        b.id === id
          ? {
              ...b,
              ...dados,
              autoria: { ...b.autoria, alteradoPor: membro.nome, alteradoEm: agora() },
            }
          : b,
      ),
    );
    setAviso("Alterações salvas.");
  };
  const excluir = (id: string) => {
    const bem = bens.find((b) => b.id === id);
    setBens((atuais) => atuais.filter((b) => b.id !== id));
    setAviso(`${bem?.nome} excluído.`);
  };

  const repetido = (nome: string, exceto?: string) =>
    comodos.some((c) => c.id !== exceto && chave(c.nome) === chave(nome));
  const criarComodo = (nome: string): ComodoFicticio | "repetido" => {
    if (repetido(nome)) return "repetido";
    const comodo = { id: crypto.randomUUID(), nome: nome.trim() };
    setComodos((atuais) => [...atuais, comodo]);
    return comodo;
  };
  const renomearComodo = (id: string, nome: string): "ok" | "repetido" => {
    if (repetido(nome, id)) return "repetido";
    setComodos((atuais) => atuais.map((c) => (c.id === id ? { ...c, nome: nome.trim() } : c)));
    return "ok";
  };
  const removerComodo = (id: string) => {
    const comodo = comodos.find((c) => c.id === id);
    const n = quantos(id);
    setComodos((atuais) => atuais.filter((c) => c.id !== id));
    setBens((atuais) => atuais.map((b) => (b.comodoId === id ? { ...b, comodoId: null } : b)));
    setAviso(
      n === 0
        ? `${comodo?.nome} removido.`
        : `${comodo?.nome} removido. ${n === 1 ? "O Bem dele ficou" : `Os ${n} Bens dele ficaram`} sem Cômodo.`,
    );
  };

  return {
    bens: bensEmOrdem,
    comodos: comodosEmOrdem,
    comodoDe,
    doFiltro,
    quantos,
    aviso,
    setAviso,
    cadastrar,
    editar,
    excluir,
    criarComodo,
    renomearComodo,
    removerComodo,
  };
}

export type BensFicticios = ReturnType<typeof useBensFicticios>;

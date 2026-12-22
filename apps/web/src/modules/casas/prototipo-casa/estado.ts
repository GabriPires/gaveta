// PROTÓTIPO (ticket #9): o estado em memória, com as regras do último Administrador.
import type { Papel } from "@gaveta/shared";
import { useState } from "react";
import {
  convitesIniciais,
  membrosIniciais,
  outrasCasas,
  type SaidaFicticia,
  type TelaDaCasa,
} from "@/modules/casas/prototipo-casa/dados";

export function useCasaFicticia(tela: TelaDaCasa) {
  const [membros, setMembros] = useState(membrosIniciais);
  const [casa, setCasa] = useState({ nome: "Casa da Praia", fuso: "America/Sao_Paulo" });
  const [aviso, setAviso] = useState<string | null>(null);
  // Na vista de um Membro, quem olha é o Bruno.
  const euId = tela === "como-membro" ? "bruno" : "ana";
  const eu = membros.find((m) => m.id === euId) ?? membrosIniciais[0];
  if (!eu) throw new Error("sem Membro");
  const administradores = membros.filter((m) => m.papel === "administrador");
  const isUltimo = (id: string) => administradores.length === 1 && administradores[0]?.id === id;

  return {
    casa,
    membros,
    convites: convitesIniciais,
    eu,
    administro: eu.papel === "administrador",
    isUltimo,
    aviso,
    avisar: setAviso,
    mudarPapel: (id: string, papel: Papel) => {
      setMembros((atuais) => atuais.map((m) => (m.id === id ? { ...m, papel } : m)));
      const nome = membros.find((m) => m.id === id)?.nome;
      setAviso(
        papel === "administrador" ? `${nome} agora é Administrador.` : `${nome} agora é Membro.`,
      );
    },
    remover: (id: string) => {
      setMembros((atuais) => atuais.filter((m) => m.id !== id));
      setAviso(
        `${membros.find((m) => m.id === id)?.nome} saiu da Casa. Os registros continuam nela.`,
      );
    },
    salvar: (dados: { nome: string; fuso: string }) => {
      setCasa(dados);
      setAviso("Alterações salvas.");
    },
    /** O que a exclusão do acesso faria com cada Casa de quem vê. */
    saidas: [
      ...outrasCasas.slice(0, 1),
      {
        id: "praia",
        nome: casa.nome,
        situacao: isUltimo(eu.id) ? "ultimo-administrador" : "livre",
      },
      ...outrasCasas.slice(1),
    ] satisfies SaidaFicticia[] as SaidaFicticia[],
  };
}

export type CasaFicticia = ReturnType<typeof useCasaFicticia>;

// PROTÓTIPO (ticket #8): os Convites em memória, para as variantes convidarem, reenviarem e
// cancelarem sem API.
import { useState } from "react";
import {
  type ConviteFicticio,
  casa,
  convitesFicticios,
  type TelaDosConvites,
} from "@/modules/casas/prototipo-convites/dados";

export function useConvitesFicticios(tela: TelaDosConvites) {
  const [convites, setConvites] = useState(tela === "vazia" ? [] : convitesFicticios);
  const [aviso, setAviso] = useState<string | null>(null);

  const convidar = (email: string) => {
    const novo: ConviteFicticio = {
      id: crypto.randomUUID(),
      email: email.trim().toLowerCase(),
      enviadoEm: casa.hoje,
      expiraEm: "2026-03-19",
      situacao: "pendente",
    };
    setConvites((atuais) => [novo, ...atuais]);
    setAviso(`Convite enviado para ${novo.email}.`);
    return novo;
  };
  const reenviar = (id: string) => {
    setConvites((atuais) =>
      atuais.map((c) =>
        c.id === id
          ? { ...c, enviadoEm: casa.hoje, expiraEm: "2026-03-19", situacao: "pendente" }
          : c,
      ),
    );
    const convite = convites.find((c) => c.id === id);
    setAviso(`Link novo enviado para ${convite?.email}. O anterior deixou de valer.`);
  };
  const cancelar = (id: string) => {
    const convite = convites.find((c) => c.id === id);
    setConvites((atuais) => atuais.filter((c) => c.id !== id));
    setAviso(`Convite de ${convite?.email} cancelado.`);
  };
  return { convites, aviso, convidar, reenviar, cancelar };
}

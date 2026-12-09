// PROTÓTIPO (ticket #8), variante A, "Seção Pessoas": uma seção nova na lateral (no celular,
// pelo menu do seletor de Casa), com o formulário de convidar no topo e os Convites abertos
// numa folha embaixo, cada um com Reenviar e Cancelar na própria linha. A seção recebe os
// Membros no ticket #9.
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { Carimbo } from "@/components/carimbo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CascaDaCasa } from "@/modules/casas/prototipo-convites/casca";
import {
  type ConviteFicticio,
  casa,
  dataCurta,
  type TelaDosConvites,
} from "@/modules/casas/prototipo-convites/dados";
import { useConvitesFicticios } from "@/modules/casas/prototipo-convites/estado";

function Formulario({
  onConvidar,
  inicial,
}: {
  onConvidar: (email: string) => void;
  inicial: string;
}) {
  const [email, setEmail] = useState(inicial);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email.trim()) return;
        onConvidar(email);
        setEmail("");
      }}
    >
      <Field>
        <FieldLabel htmlFor="a-email">E-mail de quem você quer convidar</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="a-email"
            type="email"
            className="h-10 sm:max-w-sm"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" size="lg" className="h-10">
            Convidar
          </Button>
        </div>
        <FieldDescription>
          O link vale 7 dias. Quem ainda não tem acesso ao Gaveta cria o seu pelo link.
        </FieldDescription>
      </Field>
    </form>
  );
}

function Situacao({ convite }: { convite: ConviteFicticio }) {
  if (convite.situacao === "expirado") {
    return (
      <Carimbo
        linhas={["Expirou", dataCurta(convite.expiraEm)]}
        tinta="vermelha"
        size="sm"
        semente={convite.id}
      />
    );
  }
  return <span className="text-meta">vale até {dataCurta(convite.expiraEm)}</span>;
}

export function ConvitesA({ tela }: { tela: TelaDosConvites }) {
  const { convites, aviso, convidar, reenviar, cancelar } = useConvitesFicticios(tela);
  return (
    <CascaDaCasa itens={[{ nome: "Pessoas", icone: UsersIcon, ativo: true }]}>
      <div className="flex max-w-4xl flex-col gap-8 px-4 py-6 lg:px-10 lg:py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">Pessoas</h1>
          <p className="text-meta text-muted-foreground">{casa.nome}</p>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-title">Convidar</h2>
          <Formulario
            onConvidar={convidar}
            inicial={tela === "convidar" ? "elisa@exemplo.com" : ""}
          />
          {aviso && (
            <p role="status" className="rounded-[0.2rem] bg-muted px-3 py-2.5 text-meta">
              {aviso}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-title">Convites abertos</h2>
          {convites.length === 0 ? (
            <p className="text-meta text-muted-foreground">
              Nenhum Convite esperando resposta. Quem aceita vira Membro e sai desta lista.
            </p>
          ) : (
            <>
              {/* Desktop: tabela. */}
              <table className="hidden w-full overflow-hidden rounded-[0.2rem] bg-card text-left ring-1 ring-border lg:table">
                <thead className="border-b text-label text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-[560]">E-mail</th>
                    <th className="px-4 py-2.5 font-[560]">Enviado</th>
                    <th className="px-4 py-2.5 font-[560]">Situação</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {convites.map((convite) => (
                    <tr key={convite.id} className="border-b last:border-0 hover:bg-muted">
                      <td className="px-4 py-3 font-[620]">{convite.email}</td>
                      <td className="px-4 py-3 text-meta text-muted-foreground">
                        {dataCurta(convite.enviadoEm)}
                      </td>
                      <td className="px-4 py-3">
                        <Situacao convite={convite} />
                      </td>
                      <td className="px-4 py-2 text-right">
                        <Button variant="ghost" onClick={() => reenviar(convite.id)}>
                          Reenviar
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => cancelar(convite.id)}
                        >
                          Cancelar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Celular: lista de borda a borda, com as ações na linha. */}
              <ul className="-mx-4 border-y bg-card lg:hidden">
                {convites.map((convite) => (
                  <li
                    key={convite.id}
                    className="flex flex-col gap-2 border-b px-4 py-3.5 last:border-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-[620]">{convite.email}</span>
                        <span className="text-meta text-muted-foreground">
                          enviado {dataCurta(convite.enviadoEm)}
                          {convite.situacao === "pendente" &&
                            ` · vale até ${dataCurta(convite.expiraEm)}`}
                        </span>
                      </div>
                      {convite.situacao === "expirado" && <Situacao convite={convite} />}
                    </div>
                    <div className="-ml-2.5 flex gap-1">
                      <Button variant="ghost" onClick={() => reenviar(convite.id)}>
                        Reenviar
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => cancelar(convite.id)}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <p className="text-meta text-muted-foreground lg:hidden">
          No celular, “Pessoas” fica no menu do seletor de Casa, logo abaixo das Casas.
        </p>
      </div>
    </CascaDaCasa>
  );
}

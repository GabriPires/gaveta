// PROTÓTIPO (ticket #9), variante A, "Tudo numa folha": a Casa é uma tela só, com os assuntos em
// seções separadas por fio, como as Preferências. Os Convites entram embaixo dos Membros. As
// ações de cada Membro ficam no menu da linha, e tudo confirma ali mesmo. No celular, a mesma
// folha, numa coluna. A exclusão do acesso é uma seção das Preferências que se abre no lugar.
import { EllipsisIcon, HouseIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CascaDaCasa } from "@/modules/casas/prototipo-casa/casca";
import { nomeDoPapel, type TelaDaCasa } from "@/modules/casas/prototipo-casa/dados";
import { type CasaFicticia, useCasaFicticia } from "@/modules/casas/prototipo-casa/estado";
import {
  Aviso,
  CampoDaSenha,
  ExclusaoDaCasa,
  FormularioDaCasa,
  Inicial,
} from "@/modules/casas/prototipo-casa/pecas";

function Secao({
  titulo,
  texto,
  largo,
  children,
}: {
  titulo: string;
  texto: string;
  largo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`grid gap-4 border-t pt-6 lg:gap-10 ${largo ? "lg:grid-cols-[16rem_minmax(0,44rem)]" : "lg:grid-cols-[16rem_minmax(0,26rem)]"}`}
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="text-title">{titulo}</h2>
        <p className="text-meta text-muted-foreground">{texto}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function ListaDeMembros({ estado, aberto }: { estado: CasaFicticia; aberto?: string }) {
  const [removendo, setRemovendo] = useState<string | null>(aberto ?? null);
  return (
    <ul className="overflow-hidden bg-card max-lg:-mx-4 max-lg:border-y lg:rounded-[0.2rem] lg:ring-1 lg:ring-border">
      {estado.membros.map((membro) => (
        <li key={membro.id} className="flex flex-col gap-3 border-b px-4 py-3 last:border-0">
          <div className="flex items-center gap-3">
            <Inicial nome={membro.nome} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-[620]">
                {membro.nome}
                {membro.id === estado.eu.id && (
                  <span className="font-normal text-muted-foreground"> (você)</span>
                )}
              </span>
              <span className="truncate text-meta text-muted-foreground">{membro.email}</span>
            </span>
            <span className="text-meta">{nomeDoPapel[membro.papel]}</span>
            {estado.administro && membro.id !== estado.eu.id ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Ações de ${membro.nome}`}
                  className="flex size-10 items-center justify-center rounded-lg hover:bg-muted [&_svg]:size-5"
                >
                  <EllipsisIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="min-h-10"
                      onClick={() =>
                        estado.mudarPapel(
                          membro.id,
                          membro.papel === "membro" ? "administrador" : "membro",
                        )
                      }
                    >
                      {membro.papel === "membro" ? "Tornar Administrador" : "Tornar Membro"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      className="min-h-10"
                      onClick={() => setRemovendo(membro.id)}
                    >
                      Remover da Casa
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              estado.administro && <span className="size-10" />
            )}
          </div>
          {removendo === membro.id && (
            <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
              <p className="text-[0.95rem]">
                Remover <strong className="font-[620]">{membro.nome}</strong> da Casa? Os registros
                dessa pessoa continuam nela.
              </p>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={() => estado.remover(membro.id)}>
                  Remover
                </Button>
                <Button variant="ghost" onClick={() => setRemovendo(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </li>
      ))}
      {estado.administro &&
        estado.convites.map((convite) => (
          <li key={convite.id} className="flex items-center gap-3 border-b px-4 py-3 last:border-0">
            <span className="size-8 shrink-0 rounded-full border border-dashed border-input" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{convite.email}</span>
              <span className="text-meta text-muted-foreground">
                {convite.expirado ? "Convite expirado" : "Convite esperando resposta"}
              </span>
            </span>
            <Button variant="link" className="px-0">
              Ver Convite
            </Button>
          </li>
        ))}
    </ul>
  );
}

function Sair({ estado, aberto }: { estado: CasaFicticia; aberto: boolean }) {
  const [confirmando, setConfirmando] = useState(aberto);
  if (estado.isUltimo(estado.eu.id)) {
    return (
      <p className="text-[0.95rem]">
        Você é o único Administrador. Para sair, torne outro Membro Administrador antes.
      </p>
    );
  }
  return confirmando ? (
    <div className="flex flex-col gap-3 rounded-[0.2rem] bg-muted px-4 py-3">
      <p className="text-[0.95rem]">
        Sair de <strong className="font-[620]">{estado.casa.nome}</strong>? Para voltar, você
        precisa de um novo Convite.
      </p>
      <div className="flex gap-2">
        <Button variant="destructive">Sair da Casa</Button>
        <Button variant="ghost" onClick={() => setConfirmando(false)}>
          Cancelar
        </Button>
      </div>
    </div>
  ) : (
    <Button variant="outline" className="h-10" onClick={() => setConfirmando(true)}>
      Sair da Casa
    </Button>
  );
}

function ExclusaoDoAcesso({ estado, aberta }: { estado: CasaFicticia; aberta: boolean }) {
  const [confirmando, setConfirmando] = useState(aberta);
  const bloqueada = estado.saidas.find((s) => s.situacao === "ultimo-administrador");
  if (!confirmando) {
    return (
      <Button
        variant="outline"
        className="h-10 text-destructive"
        onClick={() => setConfirmando(true)}
      >
        Excluir o acesso
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <ul className="overflow-hidden rounded-[0.2rem] bg-card ring-1 ring-border">
        {estado.saidas.map((saida) => (
          <li key={saida.id} className="flex flex-col border-b px-4 py-3 last:border-0">
            <span className="font-[620]">{saida.nome}</span>
            <span
              className={`text-meta ${saida.situacao === "livre" ? "text-muted-foreground" : "text-destructive"}`}
            >
              {saida.situacao === "livre" && "Você sai. A Casa e os seus registros continuam."}
              {saida.situacao === "sozinho" &&
                "Só você está nela: a Casa e todos os registros são excluídos."}
              {saida.situacao === "ultimo-administrador" &&
                "Você é o único Administrador. Torne outro Membro Administrador antes."}
            </span>
          </li>
        ))}
      </ul>
      {bloqueada ? (
        <Button
          variant="outline"
          className="h-10 self-start"
          onClick={() => estado.mudarPapel("bruno", "administrador")}
        >
          Abrir os Membros de {bloqueada.nome}
        </Button>
      ) : (
        <>
          <CampoDaSenha />
          <div className="flex gap-2">
            <Button variant="destructive" className="h-10">
              Excluir o acesso e o Sítio
            </Button>
            <Button variant="ghost" className="h-10" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export function CasaA({ tela }: { tela: TelaDaCasa }) {
  const estado = useCasaFicticia(tela);
  const [preferencias, setPreferencias] = useState(tela === "acesso");
  const [excluindo, setExcluindo] = useState(tela === "excluir");
  return (
    <CascaDaCasa
      estado={estado}
      itens={[
        {
          nome: "Casa",
          icone: HouseIcon,
          ativo: !preferencias,
          onClick: () => setPreferencias(false),
        },
      ]}
      preferencias={preferencias}
      onPreferencias={() => setPreferencias(true)}
      titulo={preferencias ? "Preferências" : "Casa"}
      onVoltar={() => setPreferencias(false)}
    >
      <div className="flex flex-col gap-8 px-4 py-6 lg:px-10 lg:py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-display max-lg:text-[1.75rem]">
            {preferencias ? "Preferências" : estado.casa.nome}
          </h1>
          <p className="text-meta text-muted-foreground">
            {preferencias
              ? `${estado.eu.nome} · ${estado.eu.email}`
              : `${estado.membros.length} Membros`}
          </p>
        </div>
        <Aviso texto={estado.aviso} />
        {preferencias ? (
          <>
            <Secao
              titulo="Senha"
              texto="Ao trocar, o Gaveta sai dos outros aparelhos em que você está conectado."
            >
              <Button variant="outline" className="h-10">
                Trocar a senha
              </Button>
            </Secao>
            <Secao
              titulo="Excluir o acesso"
              texto="Você sai de todas as Casas. Os registros que você criou continuam nelas, com o seu nome."
            >
              <ExclusaoDoAcesso estado={estado} aberta={tela === "acesso"} />
            </Secao>
          </>
        ) : (
          <>
            <Secao
              titulo="Membros"
              texto="Todo Membro vê e altera os registros. O Administrador também convida, remove e cuida da Casa."
              largo
            >
              <div className="flex flex-col gap-4">
                <ListaDeMembros estado={estado} aberto={tela === "membro" ? "bruno" : undefined} />
                {estado.administro && (
                  <Button size="lg" className="h-10 self-start max-lg:h-11 max-lg:w-full">
                    Convidar
                  </Button>
                )}
              </div>
            </Secao>
            {estado.administro && (
              <Secao titulo="Nome e fuso" texto="Como a Casa aparece para todos os Membros.">
                <FormularioDaCasa estado={estado} />
              </Secao>
            )}
            <Secao
              titulo="Sair da Casa"
              texto="Você deixa de ver os registros. Os que você criou continuam na Casa."
            >
              <Sair estado={estado} aberto={tela === "sair" || tela === "como-membro"} />
            </Secao>
            {estado.administro && (
              <Secao titulo="Excluir a Casa" texto="Apaga a Casa e tudo o que está guardado nela.">
                {excluindo ? (
                  <ExclusaoDaCasa estado={estado} onCancelar={() => setExcluindo(false)} />
                ) : (
                  <Button
                    variant="outline"
                    className="h-10 text-destructive"
                    onClick={() => setExcluindo(true)}
                  >
                    Excluir a Casa
                  </Button>
                )}
              </Secao>
            )}
          </>
        )}
      </div>
    </CascaDaCasa>
  );
}

import type { Casa, Convite, Membro } from "@gaveta/shared";
import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { botaoDoCabecalho, CabecalhoDoCelular } from "@/components/celular";
import { Secao } from "@/components/secao";
import { ExclusaoDaCasa } from "@/modules/casas/components/exclusao-da-casa";
import { FormularioDaCasa } from "@/modules/casas/components/formulario-da-casa";
import { MembrosDaCasa } from "@/modules/casas/components/membros-da-casa";
import { SaidaDaCasa } from "@/modules/casas/components/saida-da-casa";

/**
 * A Casa e quem participa dela (a variante A do ticket #9, "Tudo numa folha"):
 * os assuntos em seções separadas por fio, como nas Preferências. Todo Membro
 * vê os Membros e pode sair; o nome, o fuso, os Convites e a exclusão são do
 * Administrador.
 */
export function AdministracaoPage({
  casa,
  membros,
  convites,
  usuarioId,
}: {
  casa: Casa;
  membros: Membro[];
  /** Os Convites que esperam resposta. Só o Administrador os vê. */
  convites: Convite[];
  usuarioId: string;
}) {
  const administro = casa.papel === "administrador";
  return (
    <div className="flex flex-col gap-8 px-4 py-6 max-lg:pb-10 lg:px-10 lg:py-8">
      <CabecalhoDoCelular>
        <Link
          to="/casas/$casaId"
          params={{ casaId: casa.id }}
          aria-label="Voltar para o Painel"
          className={botaoDoCabecalho}
        >
          <ArrowLeftIcon />
        </Link>
        <span className="truncate font-[650]">Casa</span>
      </CabecalhoDoCelular>
      <div className="flex flex-col gap-1">
        <h1 className="text-display break-words max-lg:text-[1.75rem]">{casa.nome}</h1>
        <p className="text-meta text-muted-foreground">
          {membros.length === 1 ? "1 Membro" : `${membros.length} Membros`}
        </p>
      </div>
      <Secao
        titulo="Membros"
        descricao="Todo Membro vê e altera os registros. O Administrador também convida, remove e cuida da Casa."
        larga
      >
        <MembrosDaCasa casa={casa} membros={membros} convites={convites} usuarioId={usuarioId} />
      </Secao>
      {administro && (
        <Secao titulo="Nome e fuso" descricao="Valem para todos os Membros da Casa.">
          <FormularioDaCasa casa={casa} />
        </Secao>
      )}
      <Secao
        titulo="Sair da Casa"
        descricao="Os registros que você criou continuam na Casa, com o seu nome."
      >
        <SaidaDaCasa casa={casa} membros={membros} usuarioId={usuarioId} />
      </Secao>
      {administro && (
        <Secao titulo="Excluir a Casa" descricao="Apaga a Casa e tudo o que está guardado nela.">
          <ExclusaoDaCasa casa={casa} />
        </Secao>
      )}
    </div>
  );
}

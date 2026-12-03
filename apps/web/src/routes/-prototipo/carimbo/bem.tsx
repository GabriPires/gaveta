// PROTÓTIPO (ticket #4), direção A: detalhe do Bem (Compra, Garantias, Anexos e Anotações).
import { cn } from "cn";
import {
  CameraIcon,
  ChevronLeftIcon,
  CopyIcon,
  EllipsisIcon,
  FileTextIcon,
  ImageIcon,
  PaperclipIcon,
  PenLineIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { bens, comodos, geladeira } from "../dados";
import { brl, data, datador } from "../formato";
import { CarimboGarantia } from "./carimbo";
import { Casca, TituloDeSecao } from "./casca";

export function BemCarimbo() {
  return (
    <Casca
      secao="bens"
      cabecalhoCelular={
        <div className="flex h-14 items-center justify-between px-2">
          <a href="#prototipo" className="flex h-11 items-center gap-1 rounded-sm px-2 font-[600]">
            <ChevronLeftIcon className="size-5" />
            Bens
          </a>
          <button
            type="button"
            aria-label="Mais ações"
            className="flex size-11 items-center justify-center"
          >
            <EllipsisIcon className="size-5" />
          </button>
        </div>
      }
      celular={<Celular />}
      desktop={<Desktop />}
    />
  );
}

const g = geladeira;

function Cabeca({ grande }: { grande?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <h1
        className={cn(
          "leading-tight font-[720] text-balance",
          grande ? "text-[1.9rem]" : "text-[1.6rem]",
        )}
      >
        {g.nome}
      </h1>
      <p className="text-[0.9rem] text-muted-foreground">
        {g.comodo} · {g.marca} {g.modelo}
      </p>
    </div>
  );
}

function Cobertura() {
  return (
    <div className="flex items-center gap-5">
      <CarimboGarantia bem={g} tamanho="grande" className="shrink-0 text-[1.35rem]" />
      <p className="text-[0.92rem] text-muted-foreground">
        Pela Garantia estendida da Amparo Seguros. A do fabricante termina em 14/03/2027.
      </p>
    </div>
  );
}

function Garantias() {
  return (
    <section className="flex flex-col gap-3">
      <TituloDeSecao
        acao={
          <Button variant="link" className="h-auto px-0">
            <PlusIcon data-icon="inline-start" />
            Garantia
          </Button>
        }
      >
        Garantias
      </TituloDeSecao>
      <ul className="flex flex-col divide-y rounded-md bg-card ring-1 ring-border">
        {g.garantias.map((garantia) => (
          <li key={garantia.tipo} className="flex items-start justify-between gap-3 px-4 py-3">
            <div>
              <p className="font-[620]">
                {garantia.tipo}{" "}
                <span className="font-normal text-muted-foreground">· {garantia.quem}</span>
              </p>
              <p className="text-[0.9rem] text-muted-foreground">
                {data(garantia.inicio)} a {data(garantia.fim)}
              </p>
            </div>
            <a
              href="#prototipo"
              className="flex items-center gap-1 pt-0.5 text-[0.85rem] font-[560] text-primary"
            >
              <PaperclipIcon className="size-3.5" />
              Termo
            </a>
          </li>
        ))}
      </ul>
      <p className="rounded-md bg-muted px-4 py-3 text-[0.88rem] text-muted-foreground">
        <strong className="font-[620] text-foreground">Garantia legal.</strong> Mesmo sem Garantia
        cadastrada, o Código de Defesa do Consumidor dá 90 dias para reclamar de defeito num bem
        durável, contados da entrega ou de quando um defeito oculto aparece.
      </p>
    </section>
  );
}

function Compra() {
  const linhas = [
    ["Loja", g.compra.loja],
    ["Data", data(g.compra.data)],
    ["Valor total", brl(g.compra.total)],
    ["Pagamento", `${g.compra.forma}, ${g.compra.parcelas} parcelas`],
    ["Parcelas", g.compra.contasGeradas],
  ];
  return (
    <section className="flex flex-col gap-3">
      <TituloDeSecao
        acao={
          <a href="#prototipo" className="text-[0.88rem] font-[560] text-primary">
            Abrir Compra
          </a>
        }
      >
        Compra
      </TituloDeSecao>
      <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 rounded-md bg-card px-4 py-3 text-[0.94rem] ring-1 ring-border">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="contents">
            <dt className="text-muted-foreground">{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Identificacao() {
  return (
    <section className="flex flex-col gap-3">
      <TituloDeSecao>Identificação</TituloDeSecao>
      <dl className="grid grid-cols-[6.5rem_1fr] items-center gap-x-4 gap-y-2 rounded-md bg-card px-4 py-3 text-[0.94rem] ring-1 ring-border">
        <dt className="text-muted-foreground">Série</dt>
        <dd className="flex items-center justify-between gap-2">
          <span className="tracking-[0.02em] whitespace-nowrap">{g.serie}</span>
          <button
            type="button"
            aria-label="Copiar número de série"
            className="text-muted-foreground hover:text-foreground"
          >
            <CopyIcon className="size-4" />
          </button>
        </dd>
      </dl>
    </section>
  );
}

function Anexos({ comAlvo }: { comAlvo?: boolean }) {
  return (
    <section className="flex flex-col gap-3">
      <TituloDeSecao>Anexos</TituloDeSecao>
      <ul className="flex flex-col divide-y rounded-md bg-card ring-1 ring-border">
        {g.anexos.map((anexo) => {
          const Icone = anexo.tipo === "PDF" ? FileTextIcon : ImageIcon;
          return (
            <li key={anexo.nome} className="flex items-center gap-3 px-4 py-3">
              <Icone className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <a href="#prototipo" className="block truncate font-[560] hover:text-primary">
                  {anexo.nome}
                </a>
                <p className="text-[0.85rem] text-muted-foreground">
                  {anexo.tipo} · {anexo.tamanho} · {anexo.por}, {data(anexo.em)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {comAlvo && (
        <div className="flex h-20 items-center justify-center gap-2 rounded-md border border-dashed border-input text-[0.9rem] text-muted-foreground">
          <PaperclipIcon className="size-4" />
          Arraste fotos ou PDFs até aqui, até 20 MB
        </div>
      )}
    </section>
  );
}

function Anotacoes() {
  return (
    <section className="flex flex-col gap-3">
      <TituloDeSecao>Anotações</TituloDeSecao>
      <ul className="flex flex-col gap-3">
        {g.anotacoes.map((nota) => (
          <li key={nota.em} className="rounded-md bg-card px-4 py-3 ring-1 ring-border">
            <p className="text-[0.85rem] text-muted-foreground">
              <span className="font-[620] text-foreground">{nota.autor}</span> · {nota.em}
            </p>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-pretty">{nota.texto}</p>
          </li>
        ))}
      </ul>
      <Textarea placeholder="Escreva uma Anotação" className="min-h-20 bg-card" />
    </section>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-7 px-4 pt-5">
      <Cabeca />
      <Cobertura />
      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" className="h-14 flex-col gap-1 text-[0.8rem]">
          <CameraIcon />
          Tirar foto
        </Button>
        <Button variant="outline" className="h-14 flex-col gap-1 text-[0.8rem]">
          <PaperclipIcon />
          Anexar
        </Button>
        <Button variant="outline" className="h-14 flex-col gap-1 text-[0.8rem]">
          <PenLineIcon />
          Anotar
        </Button>
      </div>
      <Garantias />
      <Compra />
      <Anexos />
      <Anotacoes />
      <Identificacao />
      <p className="pb-4 text-[0.82rem] text-muted-foreground">{g.autoria}</p>
    </div>
  );
}

function Desktop() {
  return (
    <div className="grid min-h-svh grid-cols-[19rem_1fr]">
      <div className="sticky top-0 flex h-svh flex-col border-r bg-card">
        <div className="flex flex-col gap-3 border-b px-5 pt-7 pb-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[1.5rem] font-[720]">Bens</h2>
            <span className="text-[0.9rem] text-muted-foreground">{bens.length} na Casa</span>
          </div>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar nos Bens" className="h-9 pl-8" />
          </div>
          <div className="flex flex-col gap-2">
            <ToggleGroup variant="outline" spacing={0} defaultValue={["todos"]} className="w-full">
              <ToggleGroupItem
                value="todos"
                className="flex-1 data-[pressed]:bg-accent data-[pressed]:text-accent-foreground"
              >
                Todos
              </ToggleGroupItem>
              <ToggleGroupItem
                value="acabando"
                className="flex-1 data-[pressed]:bg-accent data-[pressed]:text-accent-foreground"
              >
                Acabando
              </ToggleGroupItem>
              <ToggleGroupItem
                value="vencida"
                className="flex-1 data-[pressed]:bg-accent data-[pressed]:text-accent-foreground"
              >
                Vencida
              </ToggleGroupItem>
            </ToggleGroup>
            <NativeSelect aria-label="Cômodo" className="w-full">
              <NativeSelectOption>Todos os Cômodos</NativeSelectOption>
              {comodos.map((c) => (
                <NativeSelectOption key={c}>{c}</NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {bens.map((bem) => (
            <li key={bem.id}>
              <a
                href="#prototipo"
                aria-current={bem.id === g.id ? "page" : undefined}
                className="flex items-center justify-between gap-3 border-b px-5 py-3 hover:bg-muted aria-[current=page]:bg-accent"
              >
                <div className="min-w-0">
                  <p className="font-[600] text-pretty">{bem.nome}</p>
                  <p className="text-[0.85rem] text-muted-foreground">{bem.comodo}</p>
                </div>
                {bem.situacao === "acabando" || bem.situacao === "vencida" ? (
                  <CarimboGarantia bem={bem} />
                ) : bem.situacao === "coberto" ? (
                  <p className="flex shrink-0 flex-col items-end leading-none">
                    <span className="text-[0.72rem] text-muted-foreground">coberto até</span>
                    <span className="mt-1 text-[1.15rem] font-[720] uppercase font-stretch-condensed">
                      {datador(bem.cobertoAte ?? "")}
                    </span>
                  </p>
                ) : (
                  <span className="shrink-0 text-[0.85rem] text-muted-foreground">
                    sem garantia
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-8 px-8 py-8">
        <header className="flex items-start justify-between gap-8">
          <div className="flex flex-col gap-5">
            <Cabeca grande />
            <div className="flex gap-2">
              <Button variant="outline" className="h-9">
                <PaperclipIcon data-icon="inline-start" />
                Anexar
              </Button>
              <Button variant="outline" className="h-9">
                Editar
              </Button>
              <Button variant="ghost" className="h-9">
                Dar Baixa
              </Button>
            </div>
          </div>
          <div className="flex max-w-[15rem] flex-col items-end gap-3 pt-2 text-right">
            <CarimboGarantia bem={g} tamanho="grande" className="text-[1.35rem]" />
            <p className="text-[0.85rem] text-muted-foreground">
              Pela estendida da Amparo Seguros; a do fabricante termina em 14/03/2027.
            </p>
          </div>
        </header>
        <div className="grid grid-cols-2 gap-7">
          <div className="flex flex-col gap-8">
            <Garantias />
            <Compra />
            <Identificacao />
          </div>
          <div className="flex flex-col gap-8">
            <Anexos comAlvo />
            <Anotacoes />
          </div>
        </div>
        <p className="text-[0.82rem] text-muted-foreground">{g.autoria}</p>
      </div>
    </div>
  );
}

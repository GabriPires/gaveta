// PROTÓTIPO (ticket #4), direção B: detalhe do Bem (Compra, Garantias, Anexos e Anotações).
import {
  CameraIcon,
  ChevronLeftIcon,
  CopyIcon,
  EllipsisIcon,
  FileTextIcon,
  ImageIcon,
  PaperclipIcon,
  SearchIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { bens, comodos, geladeira } from "../dados";
import { brl, data } from "../formato";
import { Casca, TituloDeSecao } from "./casca";
import { ReguaDeGarantia, ReguaMini } from "./regua";

const g = geladeira;

export function BemEtiqueta() {
  return (
    <Casca
      secao="bens"
      cabecalhoCelular={
        <div className="flex h-14 items-center justify-between px-2">
          <a
            href="#prototipo"
            className="cond flex h-11 items-center gap-1 px-2 text-[1.05rem] font-semibold tracking-[0.05em] uppercase"
          >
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

function RodapeDasGarantias() {
  return (
    <ul className="divide-y">
      {g.garantias.map((garantia) => (
        <li key={garantia.tipo} className="flex items-center justify-between gap-3 px-3 py-2">
          <div className="min-w-0">
            <p className="text-[0.92rem]">
              <span className="cond font-bold tracking-[0.04em] uppercase">{garantia.tipo}</span> ·{" "}
              {garantia.quem}
            </p>
            <p className="text-[0.85rem] text-muted-foreground">
              {data(garantia.inicio)} a {data(garantia.fim)}
            </p>
          </div>
          <a
            href="#prototipo"
            className="flex items-center gap-1 text-[0.85rem] font-medium underline underline-offset-4"
          >
            <PaperclipIcon className="size-3.5" />
            Termo
          </a>
        </li>
      ))}
    </ul>
  );
}

function GarantiaLegal() {
  return (
    <p className="text-[0.88rem] text-muted-foreground">
      <strong className="font-semibold text-foreground">Garantia legal:</strong> mesmo sem Garantia
      cadastrada, o Código de Defesa do Consumidor dá 90 dias para reclamar de defeito num bem
      durável, contados da entrega ou de quando um defeito oculto aparece.
    </p>
  );
}

function Compra() {
  const linhas = [
    ["Loja", g.compra.loja],
    ["Data", data(g.compra.data)],
    ["Valor total", brl(g.compra.total)],
    ["Pagamento", `${g.compra.forma}, ${g.compra.parcelas}×`],
    ["Parcelas", g.compra.contasGeradas],
  ];
  return (
    <dl className="divide-y text-[0.95rem]">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="grid grid-cols-[7rem_1fr] gap-3 py-2">
          <dt className="cond font-semibold tracking-[0.05em] text-muted-foreground uppercase">
            {rotulo}
          </dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

function Anexos() {
  return (
    <ul className="divide-y">
      {g.anexos.map((anexo) => {
        const Icone = anexo.tipo === "PDF" ? FileTextIcon : ImageIcon;
        return (
          <li key={anexo.nome} className="flex items-center gap-3 py-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center border-2 border-foreground">
              <Icone className="size-5" />
            </span>
            <div className="min-w-0">
              <a
                href="#prototipo"
                className="block truncate font-medium underline-offset-4 hover:underline"
              >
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
  );
}

function Anotacoes() {
  return (
    <div className="flex flex-col gap-3">
      <ul className="divide-y">
        {g.anotacoes.map((nota) => (
          <li key={nota.em} className="py-2.5">
            <p className="text-[0.85rem] text-muted-foreground">
              <span className="font-semibold text-foreground">{nota.autor}</span> · {nota.em}
            </p>
            <p className="mt-0.5 leading-relaxed">{nota.texto}</p>
          </li>
        ))}
      </ul>
      <Textarea placeholder="Escreva uma Anotação" className="min-h-20 bg-card" />
    </div>
  );
}

function Celular() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-5">
      <div>
        <p className="text-[0.9rem] text-muted-foreground">
          {g.comodo} · {g.marca} {g.modelo}
        </p>
        <h1 className="text-[1.6rem] leading-tight font-semibold">{g.nome}</h1>
      </div>
      <ReguaDeGarantia bem={g} rodape={<RodapeDasGarantias />} />
      <div className="grid grid-cols-2 gap-2">
        <Button>
          <CameraIcon data-icon="inline-start" />
          Tirar foto
        </Button>
        <Button variant="outline">
          <PaperclipIcon data-icon="inline-start" />
          Anexar
        </Button>
      </div>
      <GarantiaLegal />
      <Tabs defaultValue="compra">
        <TabsList variant="line" className="w-full justify-start gap-4 border-b">
          <TabsTrigger
            value="compra"
            className="cond flex-none px-0 text-[1rem] tracking-[0.05em] uppercase"
          >
            Compra
          </TabsTrigger>
          <TabsTrigger
            value="anexos"
            className="cond flex-none px-0 text-[1rem] tracking-[0.05em] uppercase"
          >
            Anexos (3)
          </TabsTrigger>
          <TabsTrigger
            value="anotacoes"
            className="cond flex-none px-0 text-[1rem] tracking-[0.05em] uppercase"
          >
            Anotações (2)
          </TabsTrigger>
        </TabsList>
        <TabsContent value="compra">
          <Compra />
          <dl className="grid grid-cols-[7rem_1fr] gap-3 border-t py-2 text-[0.95rem]">
            <dt className="cond font-semibold tracking-[0.05em] text-muted-foreground uppercase">
              Série
            </dt>
            <dd>{g.serie}</dd>
          </dl>
        </TabsContent>
        <TabsContent value="anexos">
          <Anexos />
        </TabsContent>
        <TabsContent value="anotacoes">
          <Anotacoes />
        </TabsContent>
      </Tabs>
      <p className="pb-4 text-[0.82rem] text-muted-foreground">{g.autoria}</p>
    </div>
  );
}

function Desktop() {
  return (
    <div className="grid min-h-[calc(100svh-3.5rem)] grid-cols-[23rem_1fr]">
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] flex-col overflow-hidden border-r-2 border-foreground bg-card">
        <div className="flex flex-col gap-2.5 px-5 pt-6 pb-3">
          <div className="flex items-baseline justify-between">
            <h2 className="cond text-[1.6rem] font-bold tracking-[0.03em] uppercase">Bens</h2>
            <span className="text-[0.9rem] text-muted-foreground">{bens.length} na Casa</span>
          </div>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar nos Bens" className="h-9 pl-8" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NativeSelect aria-label="Situação da garantia" className="w-full">
              <NativeSelectOption>Toda situação</NativeSelectOption>
              <NativeSelectOption>Coberto</NativeSelectOption>
              <NativeSelectOption>Acabando</NativeSelectOption>
              <NativeSelectOption>Vencida</NativeSelectOption>
              <NativeSelectOption>Sem garantia</NativeSelectOption>
            </NativeSelect>
            <NativeSelect aria-label="Cômodo" className="w-full">
              <NativeSelectOption>Todo Cômodo</NativeSelectOption>
              {comodos.map((c) => (
                <NativeSelectOption key={c}>{c}</NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto border-t-2 border-foreground">
          {bens.map((bem) => (
            <li key={bem.id}>
              <a
                href="#prototipo"
                aria-current={bem.id === g.id ? "page" : undefined}
                className="flex items-center justify-between gap-3 border-b px-5 py-2.5 hover:bg-muted aria-[current=page]:bg-(--nota-d)/35"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{bem.nome}</p>
                  <p className="text-[0.85rem] text-muted-foreground">
                    {bem.comodo} · {bem.cobertoAte ? `até ${data(bem.cobertoAte)}` : "sem garantia"}
                  </p>
                </div>
                <ReguaMini bem={bem} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-8 py-7">
        <header className="flex items-end justify-between gap-6 border-b-2 border-foreground pb-4">
          <div>
            <p className="text-[0.9rem] text-muted-foreground">
              {g.comodo} · {g.marca} {g.modelo}
            </p>
            <h1 className="text-[2rem] leading-tight font-semibold">{g.nome}</h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" className="h-9">
              <PaperclipIcon data-icon="inline-start" />
              Anexar
            </Button>
            <Button variant="outline" className="h-9">
              Editar
            </Button>
            <Button variant="outline" className="h-9">
              Dar Baixa
            </Button>
          </div>
        </header>
        <div className="mt-6 grid grid-cols-[20rem_1fr] gap-8">
          <div className="flex flex-col gap-5">
            <ReguaDeGarantia bem={g} rodape={<RodapeDasGarantias />} />
            <GarantiaLegal />
            <section className="flex flex-col">
              <TituloDeSecao>Identificação</TituloDeSecao>
              <dl className="divide-y text-[0.95rem]">
                <div className="grid grid-cols-[5rem_1fr_auto] items-center gap-3 py-2">
                  <dt className="cond font-semibold tracking-[0.05em] text-muted-foreground uppercase">
                    Série
                  </dt>
                  <dd>{g.serie}</dd>
                  <button type="button" aria-label="Copiar número de série">
                    <CopyIcon className="size-4" />
                  </button>
                </div>
                <div className="grid grid-cols-[5rem_1fr] gap-3 py-2">
                  <dt className="cond font-semibold tracking-[0.05em] text-muted-foreground uppercase">
                    Valor
                  </dt>
                  <dd>{brl(g.valor)}</dd>
                </div>
              </dl>
            </section>
          </div>
          <div className="flex flex-col gap-7">
            <section className="flex flex-col">
              <TituloDeSecao
                acao={
                  <a
                    href="#prototipo"
                    className="pb-0.5 text-[0.9rem] font-medium underline underline-offset-4"
                  >
                    Abrir Compra
                  </a>
                }
              >
                Compra
              </TituloDeSecao>
              <Compra />
            </section>
            <section className="flex flex-col">
              <TituloDeSecao>Anexos</TituloDeSecao>
              <Anexos />
            </section>
            <section className="flex flex-col">
              <TituloDeSecao>Anotações</TituloDeSecao>
              <Anotacoes />
            </section>
            <p className="text-[0.82rem] text-muted-foreground">{g.autoria}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

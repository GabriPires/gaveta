/** Os fusos do Brasil no banco IANA, com o nome da cidade como se escreve. */
const cidadesDoBrasil: Record<string, string> = {
  "America/Araguaina": "Araguaína",
  "America/Bahia": "Salvador",
  "America/Belem": "Belém",
  "America/Boa_Vista": "Boa Vista",
  "America/Campo_Grande": "Campo Grande",
  "America/Cuiaba": "Cuiabá",
  "America/Eirunepe": "Eirunepé",
  "America/Fortaleza": "Fortaleza",
  "America/Maceio": "Maceió",
  "America/Manaus": "Manaus",
  "America/Noronha": "Fernando de Noronha",
  "America/Porto_Velho": "Porto Velho",
  "America/Recife": "Recife",
  "America/Rio_Branco": "Rio Branco",
  "America/Santarem": "Santarém",
  "America/Sao_Paulo": "São Paulo, Brasília",
};

const regioes: Record<string, string> = {
  Africa: "África",
  America: "América",
  Antarctica: "Antártida",
  Arctic: "Ártico",
  Asia: "Ásia",
  Atlantic: "Atlântico",
  Australia: "Austrália",
  Europe: "Europa",
  Indian: "Índico",
  Pacific: "Pacífico",
};

export interface GrupoDeFusos {
  nome: string;
  fusos: { id: string; nome: string }[];
}

const { compare: porNome } = new Intl.Collator("pt-BR");

/**
 * Os fusos IANA que o navegador conhece, para escolher numa lista: os do Brasil
 * primeiro, pela cidade, e os outros por região. O fuso `atual` entra sempre,
 * mesmo que este navegador o chame por outro nome.
 */
export function gruposDeFusos(atual: string): GrupoDeFusos[] {
  const grupos = new Map<string, GrupoDeFusos["fusos"]>([["Brasil", []]]);
  const ids = new Set([
    ...Object.keys(cidadesDoBrasil),
    atual,
    ...Intl.supportedValuesOf("timeZone"),
  ]);
  for (const id of ids) {
    const [regiao = "", ...lugar] = id.split("/");
    const cidade = cidadesDoBrasil[id];
    const grupo = cidade ? "Brasil" : (regioes[regiao] ?? "Outros");
    const nome = cidade ?? (lugar.join(", ") || id).replaceAll("_", " ");
    grupos.set(grupo, [...(grupos.get(grupo) ?? []), { id, nome }]);
  }
  return [...grupos]
    .map(([nome, fusos]) => ({ nome, fusos: fusos.sort((a, b) => porNome(a.nome, b.nome)) }))
    .sort(
      (a, b) =>
        Number(b.nome === "Brasil") - Number(a.nome === "Brasil") || porNome(a.nome, b.nome),
    );
}

/** Que horas são agora no fuso, como "14:32". */
export function horaNoFuso(fuso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { timeStyle: "short", timeZone: fuso }).format();
}

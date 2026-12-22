import { baseUrl, compose } from "./ambiente.ts";

const nomes = ["Ana", "Bruno", "Carla"] as const;
export type Nome = (typeof nomes)[number];

export interface Semente {
  /** O cookie de sessão de cada Usuário. */
  cookies: Record<Nome, string>;
  /** O id de cada Casa. */
  casas: { praia: string; sitio: string; apartamento: string };
  /** O id da Compra da Casa da Praia, a dos Bens da Cozinha. */
  compra: string;
}

/** A senha dos três Usuários. */
export const senha = "senha-de-teste-123";

const sql = (consulta: string) =>
  compose("exec", "-T", "postgres", "psql", "-U", "gaveta", "-tAc", consulta).trim();

async function pedir(cookie: string | null, method: string, path: string, body?: unknown) {
  const response = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: {
      origin: baseUrl,
      ...(cookie && { cookie }),
      ...(body !== undefined && { "content-type": "application/json" }),
    },
    body: body === undefined ? null : JSON.stringify(body),
  });
  const texto = await response.text();
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${texto}`);
  return {
    cookie: response.headers
      .getSetCookie()
      .map((linha) => linha.split(";")[0])
      .join("; "),
    corpo: texto ? JSON.parse(texto) : null,
  };
}

async function criarUsuario(nome: Nome): Promise<string> {
  const email = `${nome.toLowerCase()}@exemplo.com`;
  sql(`insert into lista_de_permitidos (email) values ('${email}')`);
  await pedir(null, "POST", "/auth/sign-up/email", {
    name: `${nome} Teste`,
    email,
    password: senha,
  });
  sql(`update "user" set email_verified = true where email = '${email}'`);
  return (await pedir(null, "POST", "/auth/sign-in/email", { email, password: senha })).cookie;
}

/**
 * Os dados fictícios de partida:
 * - Casa da Praia: a Ana administra, com o Bruno e a Carla de Membros, um
 *   Convite aberto para o Diego, uma Furadeira que o Bruno cadastrou e uma
 *   Compra da Ana com três Bens na Cozinha;
 * - Sítio: só a Ana;
 * - Apartamento: o Bruno administra, com a Ana de Membro.
 */
export async function semear(): Promise<Semente> {
  const cookies = {
    Ana: await criarUsuario("Ana"),
    Bruno: await criarUsuario("Bruno"),
    Carla: await criarUsuario("Carla"),
  };
  const criarCasa = async (quem: Nome, nome: string): Promise<string> =>
    (await pedir(cookies[quem], "POST", "/casas", { nome })).corpo.id;
  const casas = {
    praia: await criarCasa("Ana", "Casa da Praia"),
    sitio: await criarCasa("Ana", "Sítio"),
    apartamento: await criarCasa("Bruno", "Apartamento"),
  };

  const membros: [string, Nome][] = [
    [casas.praia, "Bruno"],
    [casas.praia, "Carla"],
    [casas.apartamento, "Ana"],
  ];
  for (const [casaId, nome] of membros) {
    sql(
      `insert into membro (casa_id, usuario_id, papel) select '${casaId}', id, 'membro' from "user" where name = '${nome} Teste'`,
    );
  }
  await pedir(cookies.Ana, "POST", `/casas/${casas.praia}/convites`, {
    email: "diego@exemplo.com",
  });
  await pedir(cookies.Bruno, "POST", `/casas/${casas.praia}/bens`, { nome: "Furadeira" });
  const cozinha = await pedir(cookies.Ana, "POST", `/casas/${casas.praia}/comodos`, {
    nome: "Cozinha",
  });
  const naCozinha = { comodoId: cozinha.corpo.id };
  const compra = await pedir(cookies.Ana, "POST", `/casas/${casas.praia}/compras`, {
    loja: "Eletro Exemplo",
    data: "2026-02-27",
    valorTotal: 524_890,
    formaDePagamento: "cartao",
    parcelas: 10,
    bens: [
      {
        ...naCozinha,
        nome: "Geladeira duplex",
        marca: "Frigel",
        modelo: "FX-480",
        numeroDeSerie: "FX480-22B-0193",
        valor: 349_900,
      },
      { ...naCozinha, nome: "Fogão 5 bocas", marca: "Fornax", modelo: "Chef 5Q", valor: 128_990 },
      { ...naCozinha, nome: "Micro-ondas", marca: "Fornax" },
    ],
  });
  return { cookies, casas, compra: compra.corpo.id };
}

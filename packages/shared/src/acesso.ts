import { z } from "zod";

/** Os códigos de erro do acesso que a API devolve além dos do Better Auth. */
export const codigosDoAcesso = {
  /** O e-mail não tem Convite pendente nem está na Lista de permitidos. */
  cadastroSoPorConvite: "CADASTRO_SO_POR_CONVITE",
  /** A rota exige sessão, e a requisição não tem uma válida. */
  semSessao: "SEM_SESSAO",
} as const;

/** O tamanho da senha, o mesmo no formulário e no Better Auth. */
export const tamanhoDaSenha = { min: 8, max: 128 } as const;

/** Por quanto tempo vale o link de nova senha: no Better Auth, no e-mail e nas telas. */
export const validadeDoLinkDeNovaSenha = { horas: 1, texto: "1 hora" } as const;

const email = z
  .string()
  .trim()
  .min(1, "Informe o seu e-mail.")
  .pipe(z.email("Informe um e-mail válido."));

export const entradaSchema = z.object({
  email,
  senha: z.string().min(1, "Informe a sua senha."),
});

export type Entrada = z.output<typeof entradaSchema>;

export const nomeSchema = z.string().trim().min(1, "Informe o seu nome.");

export const senhaNovaSchema = z
  .string()
  .min(tamanhoDaSenha.min, `A senha precisa ter ${tamanhoDaSenha.min} caracteres ou mais.`)
  .max(tamanhoDaSenha.max, `A senha pode ter até ${tamanhoDaSenha.max} caracteres.`);

export const cadastroSchema = z.object({ nome: nomeSchema, email, senha: senhaNovaSchema });

export type Cadastro = z.output<typeof cadastroSchema>;

/** "Esqueci a senha": o e-mail que recebe o link para criar uma nova. */
export const pedidoDeNovaSenhaSchema = z.object({ email });

export type PedidoDeNovaSenha = z.output<typeof pedidoDeNovaSenhaSchema>;

/** A senha nova vai digitada duas vezes, e as duas precisam conferir. */
const senhaNovaRepetida = z.object({ senhaNova: senhaNovaSchema, confirmacao: z.string() });

const repeticaoConfere = (dados: z.output<typeof senhaNovaRepetida>) =>
  dados.confirmacao === dados.senhaNova;
const repeticaoNaoConfere = { path: ["confirmacao"], message: "Repita a mesma senha." };

/** A nova senha criada pelo link de "Esqueci a senha". */
export const novaSenhaSchema = senhaNovaRepetida.refine(repeticaoConfere, repeticaoNaoConfere);

export type NovaSenha = z.output<typeof novaSenhaSchema>;

/** A troca da senha por quem está com a sessão aberta, informando a atual. */
export const trocaDeSenhaSchema = senhaNovaRepetida
  .extend({ senhaAtual: z.string().min(1, "Informe a sua senha atual.") })
  .refine(repeticaoConfere, repeticaoNaoConfere);

export type TrocaDeSenha = z.output<typeof trocaDeSenhaSchema>;

/**
 * A resposta de GET /api/auth/get-session, no formato do Better Auth (ADR 0008):
 * `null` sem sessão. Sai com os nomes do domínio.
 */
export const respostaSessaoSchema = z
  .object({
    user: z.object({ id: z.string(), name: z.string(), email: z.string() }),
  })
  .nullable()
  .transform((resposta) =>
    resposta === null
      ? null
      : { usuario: { id: resposta.user.id, nome: resposta.user.name, email: resposta.user.email } },
  );

export type RespostaSessao = z.input<typeof respostaSessaoSchema>;
export type Sessao = NonNullable<z.output<typeof respostaSessaoSchema>>;

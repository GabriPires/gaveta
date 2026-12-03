/** Os códigos de erro do acesso que a API devolve além dos do Better Auth. */
export const codigosDoAcesso = {
  /** O e-mail não tem Convite pendente nem está na Lista de permitidos. */
  cadastroSoPorConvite: "CADASTRO_SO_POR_CONVITE",
} as const;

/** O tamanho da senha, o mesmo no formulário e no Better Auth. */
export const tamanhoDaSenha = { min: 8, max: 128 } as const;

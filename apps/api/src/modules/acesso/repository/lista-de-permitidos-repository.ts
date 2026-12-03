/** A porta da Lista de permitidos. Os e-mails chegam já normalizados, em minúsculas. */
export interface ListaDePermitidosRepository {
  /** Devolve `false` quando o e-mail já estava na lista. */
  adicionar(email: string): Promise<boolean>;
  /** Devolve `false` quando o e-mail não estava na lista. */
  remover(email: string): Promise<boolean>;
  contem(email: string): Promise<boolean>;
  /** Em ordem alfabética. */
  listar(): Promise<string[]>;
}

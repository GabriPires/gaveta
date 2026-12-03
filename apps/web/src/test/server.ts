import { setupServer } from "msw/node";

/**
 * A API simulada dos testes. Cada teste declara as respostas de que precisa com
 * `server.use(...)`, e uma chamada sem resposta declarada falha o teste.
 */
export const server = setupServer();

# Contrato REST com schemas Zod compartilhados, e o SPA servido pela própria API

A API é REST com JSON, e o contrato são os schemas Zod de `packages/shared`. O Fastify usa esses schemas para validar a entrada, e o web usa os mesmos para tipar as chamadas e validar os formulários. Os schemas são escritos para a API, e não derivados das tabelas (sem `drizzle-zod`), porque o formato exposto e o formato guardado mudam por motivos diferentes. O web é um SPA com React e Vite, sem renderização no servidor, porque o uso é sempre logado e não precisa de SEO. Em produção, um único container roda o Fastify, que serve a API em `/api` e os arquivos compilados do SPA em `/`. Assim, front e API ficam no mesmo endereço, o cookie de sessão funciona sem CORS, e há um Dockerfile e um deploy só.

## Opções consideradas

- **tRPC ou ts-rest**: acoplariam mais o front à API e acrescentariam uma biblioteca, sem resolver um problema que os schemas compartilhados não resolvam.
- **Next.js**: traria um segundo servidor, com rotas, renderização e autenticação próprias.
- **Dois serviços no Coolify** (API e web estático, com roteamento de `/api`): mais peças para a mesma escala.

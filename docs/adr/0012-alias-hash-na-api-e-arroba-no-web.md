# Alias `#/` na API e `@/` no web

Os dois apps usam um alias para os imports não dependerem da profundidade da pasta, mas não o mesmo. A API usa `#/`, declarado no campo `imports` do `package.json` (`"#/*": "./src/*"`): o Node 26 resolve esse alias sozinho, inclusive com arquivos `.ts`, sem hook de resolução, sem carregador externo e sem flag no comando de start. O web usa `@/`, resolvido pelo Vite e pelo tsconfig, que é o padrão que o CLI do shadcn usa nos componentes que gera. O pacote compartilhado é importado pelo nome do workspace, nunca por alias.

## Opções consideradas

- **`@/` também na API**: o Node só resolve sozinho aliases que começam com `#`. O `@/` exigiria um hook de resolução carregado em todo processo (`node --import ./alias.ts`), e um processo iniciado sem ele quebraria no primeiro import.
- **`#/` também no web**: funcionaria, mas iria contra o padrão do shadcn e obrigaria a ajustar cada componente gerado.

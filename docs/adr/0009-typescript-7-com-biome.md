# TypeScript 7 com Biome, sem ESLint

O monorepo usa o TypeScript 7 (o compilador nativo) e o Biome para lint e formatação. O `typescript-eslint`, base do ESLint para TypeScript, só aceita TypeScript abaixo da versão 6.1. Ficar com ESLint e Prettier prenderia o projeto no TypeScript 6. O Biome faz lint e formatação numa ferramenta só, é muito mais rápido e já tem regras que usam inferência de tipos. Em troca, perdemos algumas regras estritas do `typescript-eslint`. Voltar ao ESLint só faz sentido quando o `typescript-eslint` aceitar o TypeScript 7 e alguma regra perdida fizer falta.

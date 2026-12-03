# syntax=docker/dockerfile:1

# A imagem de produção: um container só, com a API servindo /api e o web
# compilado em / (ADR 0006). A API roda o TypeScript direto, sem build.

# A mesma versão do .nvmrc.
ARG NODE_VERSION=26.14.0

FROM node:${NODE_VERSION}-alpine AS pnpm
WORKDIR /app
COPY package.json ./
# O pnpm na versão do campo packageManager.
RUN npm install --global "pnpm@$(node -p 'require("./package.json").packageManager.split("@")[1]')"
# Só os manifestos: o cache das dependências sobrevive às mudanças do código.
COPY pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

# Compila o web.
FROM pnpm AS web
# Sem scripts: o `prepare` da raiz instala os hooks do git, que não existem aqui.
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@gaveta/web..."
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm --filter @gaveta/web build

# Só as dependências de produção da API e do pacote compartilhado.
FROM pnpm AS api-deps
RUN pnpm install --frozen-lockfile --ignore-scripts --prod --filter "@gaveta/api..."

FROM node:${NODE_VERSION}-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=api-deps /app ./
COPY packages/shared packages/shared
COPY apps/api apps/api
COPY --from=web /app/apps/web/dist apps/web/dist
ENV WEB_DIR=/app/apps/web/dist
USER node
EXPOSE 3000
CMD ["node", "apps/api/src/server.ts"]

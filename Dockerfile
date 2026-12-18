# Multi-stage build for the AI backend (apps/server). Lives at the repo
# root (not apps/server/) because az containerapp up --source . expects a
# Dockerfile at the root of the given source directory, and this build
# needs repo-root context anyway for the sibling packages/* workspace deps:
#   docker build -t pokemon-champions-server .

FROM node:20-slim AS base
RUN npm install -g pnpm@9.15.0
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/schemas/package.json packages/schemas/
COPY packages/data/package.json packages/data/
COPY packages/rules-engine/package.json packages/rules-engine/
COPY apps/server/package.json apps/server/
RUN pnpm install --frozen-lockfile
COPY packages/schemas packages/schemas
COPY packages/data packages/data
COPY packages/rules-engine packages/rules-engine
COPY apps/server apps/server
RUN pnpm --filter @pokemon-champions/server... run build

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /repo/package.json /repo/pnpm-lock.yaml /repo/pnpm-workspace.yaml ./
COPY --from=build /repo/packages ./packages
COPY --from=build /repo/apps/server ./apps/server
RUN pnpm install --frozen-lockfile --prod --filter @pokemon-champions/server...
WORKDIR /repo/apps/server
EXPOSE 3000
CMD ["node", "dist/index.js"]

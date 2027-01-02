# syntax=docker/dockerfile:1

ARG NODE_VERSION=26
ARG PNPM_VERSION=12.23.0
ARG PLAYWRIGHT_VERSION=1.65.1

# --- base: Node and pnpm, shared by every stage that runs JavaScript -------------------------
FROM node:${NODE_VERSION}-bookworm-slim AS base
ARG PNPM_VERSION
RUN npm install --global pnpm@${PNPM_VERSION} && npm cache clean --force
WORKDIR /app

# --- dev: the development environment. The repo is bind-mounted over /app ---------------------
FROM base AS dev
# The container runs as the host user (see docker-compose.dev.yml), who has no account here:
# give it a writable home and a writable pnpm store.
ENV HOME=/home/dev \
    npm_config_store_dir=/pnpm-store \
    pnpm_config_store_dir=/pnpm-store
RUN mkdir -p /home/dev /pnpm-store && chmod 1777 /home/dev /pnpm-store
USER node
EXPOSE 5173
CMD ["pnpm", "dev"]

# --- e2e: dev plus the browser Playwright drives ---------------------------------------------
FROM dev AS e2e
ARG PLAYWRIGHT_VERSION
USER root
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
# Must match the @playwright/test version pinned in package.json.
RUN npx --yes playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium \
    && chmod -R a+rX /ms-playwright \
    && rm -rf /var/lib/apt/lists/* /root/.npm
USER node
CMD ["pnpm", "test:e2e"]

# --- build: compile the production bundle ----------------------------------------------------
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# --- runtime: nginx serving the bundle, without Node and without root -------------------------
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

# Only SIRIUS_* variables are substituted into the nginx template; nginx's own $vars stay.
ENV NGINX_ENVSUBST_FILTER="^SIRIUS_" \
    SIRIUS_API_UPSTREAM="http://backend:8000" \
    SIRIUS_MAX_BODY_SIZE="600m" \
    SIRIUS_API_BASE_URL="/api" \
    SIRIUS_INSTANCE_NAME="Cliponomicon" \
    SIRIUS_ACCENT_COLOR="#8b5cf6"

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 docker/docker-entrypoint.d/40-sirius-config.sh /docker-entrypoint.d/
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

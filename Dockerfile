# syntax=docker/dockerfile:1

# ---- build stage ----
FROM oven/bun:1.3-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .

# Vite inlines VITE_* vars into the bundle at build time - there is no
# server to inject config at runtime for a static SPA, so the API URL is
# fixed per image. Rebuild (with a different --build-arg) to point this
# image at a different backend; see the README's Docker section.
ARG VITE_API_BASE_URL=http://localhost:3000
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN bun run build

# ---- runtime stage: static files behind nginx, non-root ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:8080/ >/dev/null || exit 1

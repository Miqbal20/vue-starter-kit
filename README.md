# Vue Boilerplate

A simple Vue 3 + TypeScript + Tailwind CSS v4 + Vite frontend boilerplate, wired up to the [`hono-boilerplate-template`](https://github.com/Miqbal20/hono-boilerplate-template) backend. Clean UI, dark-blue accent theme.

## Description

Consumes every endpoint of the sibling Hono CRUD API: JWT auth, a dashboard summary, full items CRUD, and RBAC management (roles, permissions, and their assignments). Meant as a starting point to fork for a new project, not a finished product.

## Prerequisites

- [Bun](https://bun.sh) (or Node.js 22.22.2+ / 24.15+ with npm/pnpm)
- The `hono-boilerplate-template` backend running locally (see its own README) — this app has nothing to talk to without it

## Installation

```bash
bun install
cp .env.example .env      # point VITE_API_BASE_URL at your running backend
```

## Usage

```bash
bun run dev         # start the Vite dev server (http://localhost:5173)
bun run build        # type-check + production build to dist/
bun run preview       # preview the production build locally
bun run typecheck      # vue-tsc, no emit
bun run lint           # ESLint (bun run lint:fix to auto-fix)
bun run format         # Prettier (bun run format:check in CI)
bun run test          # run the Vitest suite once
bun run test:watch     # Vitest in watch mode
```

Log in with a user seeded on the backend (`bun run db:seed` in `hono-boilerplate-template`).

## Docker

```bash
docker compose up --build     # builds the static bundle behind nginx, serves on http://localhost:5173
```

- Single-stage-visible but internally two-stage `Dockerfile`: `build` (Bun, `vite build`) → `runtime` (`nginx-unprivileged`, non-root, serves the static output on port 8080, mapped to host `5173`).
- **Vite bakes `VITE_API_BASE_URL` into the bundle at build time** — there's no server-side process to inject config at runtime for a static SPA. `docker-compose.yml` passes it as a build arg (`args.VITE_API_BASE_URL`, defaulting to `${VITE_API_BASE_URL}` from `.env` if present, else `http://localhost:3000`). Pointing this image at a different backend means rebuilding with a different `--build-arg VITE_API_BASE_URL=...`, not just changing an env var at container start.
- `docker/nginx.conf` has a SPA fallback (`try_files ... /index.html`) so refreshing on a client-side route (e.g. `/items`) doesn't 404.

## Deploying to Vercel

`vercel.json` sets the Vite framework preset, `bun install`/`bun run build`, `dist/` as the output, and a catch-all rewrite to `index.html` (needed because Vue Router uses history mode — without it, refreshing on `/items` 404s).

Set `VITE_API_BASE_URL` in the Vercel project's Environment Variables (per environment: Production/Preview/Development) before deploying — Vite bakes it into the bundle at build time, and Vercel already rebuilds per deployment, so this fits Vercel's model without the extra runtime-config machinery a long-lived Docker image would need. Point it at the backend's Vercel deployment URL if that's deployed too (see the backend's own README — it requires `DB_TYPE=postgres` there).

## Configuration

| Var | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the Hono backend, e.g. `http://localhost:4000` |

The backend must allow this app's origin via CORS (`CORS_ORIGIN` in the backend's `.env`, default `http://localhost:5173`).

## Project structure

```
src/
  components/
    ui/           reusable base components (BaseButton, BaseModal, ResourceFormModal, Pagination, ToastContainer, ...)
    layout/        AppShell, AppSidebar, AppHeader
  composables/     useToast, useApiError
  lib/             api-client.ts (axios instance + envelope unwrapping)
  router/          Vue Router config + auth guard
  schemas/         Zod form schemas (mirror the backend's validation)
  services/        one module per backend resource (auth, dashboard, item, role, permission)
  stores/          auth.store.ts (Pinia)
  test/            Vitest setup + shared MSW server
  types/           api.ts — TS types mirroring the backend's zod schemas
  views/           page components, one per route
```

## Libraries

- **Forms & validation:** [TanStack Form](https://tanstack.com/form) + [Zod](https://zod.dev) — see `LoginPage.vue` and `ResourceFormModal.vue`.
- **Utilities:** [VueUse](https://vueuse.org).
- **Tooling:** ESLint (flat config, `eslint.config.ts`), Prettier, and Vue DevTools as a dev-server overlay.

## Testing

[Vitest](https://vitest.dev) + [`@vue/test-utils`](https://test-utils.vuejs.org) + [MSW](https://mswjs.io) (intercepts HTTP at the network boundary — real `apiClient`/service code runs against mocked responses, nothing internal is mocked). Tests are colocated next to the code they cover (`Foo.vue` → `Foo.spec.ts`). Covers the auth store, the API client's error/401 handling, representative service request-shaping, and UI components with real logic (`Pagination`, `BaseInput`, `BaseModal`). Purely presentational components (`BaseButton`, `BaseCard`, `Spinner`, ...) are intentionally untested.

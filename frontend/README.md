# Frontend — Online Library

React + Vite + TypeScript SPA that talks to the NestJS API in `backend/`.

## Setup

```bash
# From monorepo root
pnpm install

# Copy env template
cp frontend/.env.example frontend/.env
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (default: `/api`, proxied by Vite to Nest on port 3001) |

In development, leave `VITE_API_URL=/api` and use the Vite proxy (see `vite.config.ts`). For a direct backend URL without proxy, set e.g. `http://localhost:3001/api`.

See the [root README](../README.md) for PostgreSQL, migrations, and the demo account.

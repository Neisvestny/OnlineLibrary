# Frontend — Online Library

React + Vite + TypeScript SPA for the online library project.

## Setup

```bash
# From monorepo root
pnpm install

# Copy env template
cp .env.example .env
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
| `VITE_API_URL` | Backend API base URL (default: `http://localhost:3001/api`) |

Currently uses in-memory mocks until the Express backend is connected.

# Online Library

Monorepo for the **Online Library** test assignment — search books via Open Library, likes, comments, reading lists, and user profiles.

## Structure

```
├── frontend/     # React + Vite + TypeScript SPA
├── backend/      # NestJS + TypeORM + PostgreSQL API
├── docs/         # ER diagram, screenshots
├── docker-compose.yml
├── pnpm-workspace.yaml
└── turbo.json
```

## Requirements

- Node.js **v24.1.0** (see `.nvmrc`)
- [pnpm](https://pnpm.io/) **9.x**
- [Docker](https://www.docker.com/) (PostgreSQL)

## Quick start

```bash
pnpm install

# 1. PostgreSQL only (not the full app stack)
docker compose up -d

# 2. Backend environment
cp backend/.env.example backend/.env

# 3. Apply database migrations (synchronize is off)
pnpm --filter backend migration:run

# 4. Frontend environment
cp frontend/.env.example frontend/.env

# 5. Run frontend + backend
pnpm dev
```

TypeORM `synchronize` is **disabled**. Schema changes go through migrations only (`pnpm --filter backend migration:run`).

If you previously used auto-sync and migrations fail on existing tables, reset the volume (`docker compose down -v`) and run migrations on a clean database.

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3001/api |
| **Swagger UI** | http://localhost:3001/api/docs |
| Health check | http://localhost:3001/api/health |

### Demo account

In `development`, a demo user is seeded when `SEED_DEMO_USER=true` (default in `.env.example`):

- **Username:** `bookworm42`
- **Password:** `password`

Outside development the seed defaults to off — do not enable it in production.

### Catalog filters note

Home/search filters (`genre`, year range, sort) are applied via the API and Open Library query composition. `likes_desc` and `title_asc` on the catalog are **page-local** (Open Library has no global likes index).
## Typical flow (Swagger or UI)

1. `POST /api/auth/register` or login with demo user → copy JWT.
2. In Swagger click **Authorize** and paste `Bearer <token>`.
3. `GET /api/books/search?q=war` — browse catalog.
4. `GET /api/books/OL45804W` — book details.
5. Like, comment, set reading status on a book.
6. Open dashboard pages in the frontend (profile, likes, reading list, comments).

## Scripts (root)

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start frontend + backend (Turbo) |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm test` | Run backend e2e and frontend unit tests |

## Package docs

- [frontend/README.md](./frontend/README.md) — Vite SPA, env vars
- [backend/README.md](./backend/README.md) — NestJS API modules, auth, Swagger

## Architecture

```mermaid
flowchart LR
  Browser --> Frontend
  Frontend --> BackendAPI
  BackendAPI --> PostgreSQL
  BackendAPI --> OpenLibrary
  BackendAPI --> MemoryCache
```

Books are **not** stored in PostgreSQL — only Open Library `olid` references in likes, comments, and reading list.

## Submission docs

| File | Description |
|------|-------------|
| [docs/database.jpeg](./docs/database.jpeg) | ER diagram (PostgreSQL entities) |
| [docs/results.docx](./docs/results.docx) | Screenshots of key UI screens |

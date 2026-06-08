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

# 3. Frontend environment
cp frontend/.env.example frontend/.env

# 4. Run frontend + backend
pnpm dev
```

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3001/api |
| **Swagger UI** | http://localhost:3001/api/docs |
| Health check | http://localhost:3001/api/health |

### Demo account

After the first backend start a demo user is seeded:

- **Username:** `bookworm42`
- **Password:** `password`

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

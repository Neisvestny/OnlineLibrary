# Backend — Online Library (NestJS)

NestJS + TypeScript + PostgreSQL (TypeORM) API with JWT auth and Open Library integration.

## Stack

- **NestJS** — HTTP API (`@nestjs/platform-express`)
- **TypeORM** — PostgreSQL (users, likes, comments, reading list)
- **JWT** — `Authorization: Bearer <token>`
- **Open Library** — external search and book details
- **Swagger** — OpenAPI 3 at `/api/docs`

## Setup

```bash
# From repo root — start PostgreSQL only (see root README)
docker compose up -d

# Backend env
cp backend/.env.example backend/.env

pnpm install
pnpm --filter backend migration:run
pnpm --filter backend dev
```

| URL | Description |
|-----|-------------|
| http://localhost:3001/api | API base |
| http://localhost:3001/api/docs | **Swagger UI** (disabled when `NODE_ENV=production`) |
| http://localhost:3001/api/health | Health check |

## Environment (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port (default `3001`) |
| `NODE_ENV` | `development`, `test`, or `production` |
| `DATABASE_URL` | **Required.** PostgreSQL connection string |
| `JWT_SECRET` | **Required.** Signing secret for JWT |
| `JWT_EXPIRES_IN` | Token TTL (e.g. `7d`) |
| `OPEN_LIBRARY_BASE_URL` | Open Library API base |
| `CACHE_TTL_SECONDS` | OL response cache TTL in seconds (default `1800`) |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated |
| `ENABLE_SWAGGER` | `true` / `false` (off in production) |
| `SEED_DEMO_USER` | Seed demo user on boot (default `true` in development, `false` otherwise) |

Schema is managed with TypeORM migrations (`synchronize: false`). Scripts: `migration:run`, `migration:revert`, `migration:generate`.

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | — | Register (username, email, password) |
| `POST` | `/auth/login` | — | Login → JWT |
| `GET` | `/auth/check-username` | — | Username availability |

Demo user (when `SEED_DEMO_USER=true`): `bookworm42` / `password`

Protected routes require header: `Authorization: Bearer <accessToken>`

Use **Authorize** in Swagger to test authenticated endpoints.

## Main API groups

| Tag | Description |
|-----|-------------|
| `auth` | Registration and login |
| `books` | Search, details, likes, comments, reading status |
| `users` | Profile, collections, password/username/avatar |
| `comments` | Edit/delete own comments |
| `health` | Liveness check |

Full request/response schemas: **http://localhost:3001/api/docs**

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | NestJS watch mode |
| `pnpm build` | Compile to `dist/` |
| `pnpm start` | Run compiled app |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | E2E tests (requires PostgreSQL) |
| `pnpm migration:run` | Apply pending migrations |
| `pnpm migration:revert` | Revert last migration |

## Module structure

| Path | Responsibility |
|------|----------------|
| `src/docs/swagger.ts` | Swagger / OpenAPI setup |
| `src/modules/auth` | Register, login, JWT |
| `src/modules/users` | Profile, collections, account settings |
| `src/modules/books` | Open Library proxy + book actions |
| `src/modules/likes` | Like persistence |
| `src/modules/comments` | Comment CRUD |
| `src/modules/reading-list` | Reading statuses |
| `src/integrations/open-library` | HTTP client, LRU cache, throttle |
| `src/database/entities` | TypeORM entities |

Books are **not** stored in DB — only Open Library `olid` references.

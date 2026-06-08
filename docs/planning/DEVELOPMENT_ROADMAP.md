# Development Roadmap

Ordered phases with dependencies. Estimates assume one experienced full-stack developer.

**Current baseline:** Full-stack E2E with real API; overall assignment ~95%.

---

# Phase 1 — Backend Foundation

**Goal:** Runnable NestJS API with PostgreSQL and JWT auth.

**Duration:** ~3–5 days

### Tasks

1. Implement `backend/src/main.ts`: `NestFactory.create`, `ValidationPipe`, CORS (`http://localhost:5173`), global prefix `api`.
2. Wire `AppModule`: `ConfigModule`, `DatabaseModule`, `AuthModule`.
3. Implement `user.entity.ts` with TypeORM (`id`, `username` unique, `passwordHash`, `createdAt`, `updatedAt`).
4. Add `docker-compose.yml` with PostgreSQL; document in root `README.md`.
5. Configure `database.config.ts` from `DATABASE_URL` in `backend/.env.example`.
6. Implement `AuthService`: register (bcrypt cost 10), login (JWT sign, e.g. 7d expiry).
7. Implement `AuthController`: `POST /auth/register`, `POST /auth/login`, `GET /auth/check-username`.
8. Implement `JwtAuthGuard` + `CurrentUser` decorator.
9. Seed optional demo user `bookworm42` via migration or script.
10. `GET /health` on `app.controller.ts`.

### Expected Result

- `pnpm --filter backend dev` starts server on port 3001 (or env).
- Register/login return real JWT.
- Swagger not required yet; Postman/curl can auth.

**Depends on:** Nothing (first phase).

---

# Phase 2 — Open Library Integration

**Goal:** External book search and detail with cache and throttle per PDF.

**Duration:** ~2–4 days

### Tasks

1. Implement `OpenLibraryService.search(q, page, limit)` using axios to `openlibrary.org/search.json`.
2. Implement `getWork(olid)` → `works/{olid}.json`.
3. Implement `open-library.cache.ts` with `lru-cache`, TTL 30 minutes.
4. Add throttle queue (1 request/second) wrapping outbound OL calls.
5. Map OL JSON to `BookSummaryDto` / `BookDetailDto` (`olid`, title, authors[], description, coverUrl).
6. `BooksController`: `GET /books/search`, `GET /books/:olid`.
7. Unit test OL mapper with fixture JSON (optional bonus).

### Expected Result

- Guest can search real books via API.
- Repeated identical queries served from cache within 30 min.
- No more than 1 OL HTTP request per second.

**Depends on:** Phase 1 (app bootstrap).

---

# Phase 3 — Domain Persistence (Likes, Comments, Reading List)

**Goal:** User-specific data in PostgreSQL keyed by `olid`.

**Duration:** ~4–6 days

### Tasks

1. Implement entities: `like.entity.ts`, `comment.entity.ts`, `reading-list-item.entity.ts` with indexes and unique `(userId, olid)` on likes.
2. `LikesModule`: like/unlike, count by olid, paginated user likes.
3. `CommentsModule`: CRUD with ownership, paginated by book and by user.
4. `ReadingListModule`: set status, remove, list with filter.
5. `UsersModule`: profile get, patch username, patch password (verify current).
6. Enrich book detail endpoint: `likesCount` + `isLiked` + `readingStatus` for authenticated user.
7. Apply `JwtAuthGuard` on mutating routes; public read for comments list and likes count.

### Expected Result

- All US-4 through US-11 data persisted across server restarts.
- Books still not stored as rows — only `olid` in join tables.

**Depends on:** Phase 1.

**Can parallel with Phase 2** after Phase 1 if two developers; likes/comments do not need OL for existing olids from search.

---

# Phase 4 — Frontend API Integration

**Goal:** Replace mocks with `apiClient`; align types to `olid`.

**Duration:** ~3–5 days

### Tasks

1. Set `VITE_API_URL=http://localhost:3001/api` in `frontend/.env`.
2. Refactor `api/auth.ts` → HTTP; update `auth-store` for real JWT.
3. Refactor `api/books.ts` → search, detail, like, reading status endpoints.
4. Refactor `api/comments.ts`, `api/user.ts`.
5. Update `types/index.ts`: clarify `Book.id` as Open Library work id.
6. Update routes/links: use `olid` from search results (remove `b1` mock links).
7. Remove or feature-flag `mocks/` imports from production path.
8. `queryClient.clear()` on logout in `use-auth.ts`.
9. Fix `command-palette.tsx` to call search API (debounced).
10. Run `pnpm --filter frontend lint` + `typecheck`; manual E2E all user stories.

### Expected Result

- Full stack works: Vite + Nest + Postgres + Open Library.
- Demo flow: register → search "Tolstoy" → open book → like → comment → dashboard lists.

**Depends on:** Phases 1–3.

---

# Phase 5 — Swagger, Docs, and Submission Package

**Goal:** Meet PDF deliverables and evaluation criteria §7.

**Duration:** ~1–2 days

### Tasks

1. Implement `backend/src/docs/swagger.ts` — DocumentBuilder, bearer auth, serve at `/api/docs`.
2. Add Swagger decorators to all controllers.
3. Update root `README.md` with Swagger URL, env setup, docker compose.
4. Fix `frontend/README.md` (remove Express reference).
5. Create real `docs/database.jpeg` ER diagram (Users, Likes, Comments, ReadingListItems — no Books table).
6. Complete `docs/AI_USAGE.md` with tools and prompts used.
7. Capture screenshots → `docs/results.docx` (all pages: guest search, detail, login, dashboard sections).
8. Optional: add `.eslintrc.json` that extends flat config for assignment checkbox.

### Expected Result

- Reviewer can open Swagger and reproduce all flows from README.
- Submission folder complete per PDF structure.

**Depends on:** Phase 4.

---

# Phase 6 — Hardening and Quality (P2/P3)

**Goal:** Production-minded polish and bonus points.

**Duration:** ~2–4 days (optional)

### Tasks

1. Uniform error handling on dashboard pages (`error-state.tsx`).
2. `HttpExceptionFilter` with consistent error JSON shape.
3. Accessibility pass (focus, labels, live regions).
4. React.lazy on dashboard routes.
5. Backend e2e tests (supertest): auth + like flow.
6. Frontend vitest for `LikeButton` + `CommentList`.

### Expected Result

- Bonus criteria: tests + throttle documented.

**Depends on:** Phase 5.

---

## Phase Dependency Diagram

```mermaid
flowchart LR
  P1[Phase 1 Foundation]
  P2[Phase 2 Open Library]
  P3[Phase 3 DB Domain]
  P4[Phase 4 Frontend Wire]
  P5[Phase 5 Docs]
  P6[Phase 6 Polish]
  P1 --> P2
  P1 --> P3
  P2 --> P4
  P3 --> P4
  P4 --> P5
  P5 --> P6
```

---

## Milestone Checklist

| Milestone | User stories unlocked | Target phase |
|-----------|----------------------|--------------|
| M1 Auth works | US-1 | Phase 1 |
| M2 Guest search | US-2 | Phase 2 |
| M3 Guest detail + comments read | US-3 | Phase 2 + 3 |
| M4 Likes | US-4 | Phase 3 + 4 |
| M5 Comments write | US-5 | Phase 3 + 4 |
| M6 Reading list | US-6, US-7 | Phase 3 + 4 |
| M7 My likes / search collections | US-8, US-9 | Phase 4 |
| M8 Comment history | US-10 | Phase 4 |
| M9 Profile | US-11 | Phase 4 |
| M10 Submission ready | Eval §7 | Phase 5 |

---

## Total Estimated Remaining Effort

| Phase | Days (single dev) |
|-------|-------------------|
| 1 | 3–5 |
| 2 | 2–4 |
| 3 | 4–6 |
| 4 | 3–5 |
| 5 | 1–2 |
| 6 | 2–4 (optional) |
| **Total** | **15–26 days** |

Frontend mock work is largely done; **backend + integration dominate** remaining effort.

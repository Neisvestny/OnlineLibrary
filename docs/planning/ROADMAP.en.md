# Online Library — Development Roadmap (English)

> **Pair:** [Русская версия](./ROADMAP.ru.md)  
> **Related:** [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) (technical detail), [FINAL_STATUS.md](./FINAL_STATUS.md)

**As of:** 2026-06-08  
**Current progress:** ~95% of the full test assignment · Full-stack E2E ready

---

## Where you are now

| Done | Remaining (optional) |
|------|---------------------|
| NestJS API + PostgreSQL + JWT | Extra e2e / unit tests |
| Open Library search and book details | Screenshots in `docs/results.docx` |
| Likes, comments, reading list in DB | Final UI polish |
| Frontend on `apiClient` | Deployment (out of scope) |
| Swagger at `/api/docs` | — |
| Vitest + backend e2e | — |

**The stack works end-to-end.** Next: submission docs and bonus tests.

---

## Overview

```mermaid
flowchart LR
  P1[Phase 1<br/>Backend + Auth]
  P2[Phase 2<br/>Open Library]
  P3[Phase 3<br/>DB Domain]
  P4[Phase 4<br/>Frontend API]
  P5[Phase 5<br/>Docs & Submit]
  P6[Phase 6<br/>Polish optional]
  P1 --> P2
  P1 --> P3
  P2 --> P4
  P3 --> P4
  P4 --> P5
  P5 --> P6
```

| Phase | Focus | Duration | Unlocks |
|-------|--------|----------|---------|
| 1 | NestJS + PostgreSQL + JWT | 3–5 days | Login / register (US-1) |
| 2 | Open Library search & detail | 2–4 days | Guest search & books (US-2, US-3) |
| 3 | Likes, comments, reading list in DB | 4–6 days | US-4 – US-11 (server-side) |
| 4 | Frontend → real API (`olid`) | 3–5 days | Full stack E2E |
| 5 | Swagger, README, screenshots | 1–2 days | Submission package |
| 6 | Tests, a11y, CI (optional) | 2–4 days | Bonus points |

**Total (one developer):** about **15–26 working days**.

---

## Phase 1 — Backend foundation

**Goal:** A running API: register, login, JWT, PostgreSQL.

### Tasks

1. Bootstrap `backend/src/main.ts` — NestFactory, `ValidationPipe`, CORS for `http://localhost:5173`, global prefix `/api`.
2. Connect `AppModule`: Config, Database, Auth.
3. Implement `User` entity (unique `username`, `passwordHash`, timestamps).
4. Add `docker-compose.yml` for PostgreSQL; document in root `README.md`.
5. `AuthService`: register (bcrypt), login (JWT, e.g. 7 days).
6. Endpoints: `POST /auth/register`, `POST /auth/login`, `GET /auth/check-username`.
7. `JwtAuthGuard` + `@CurrentUser()`.
8. Optional seed user `bookworm42`.
9. `GET /health`.

### Done when

- `pnpm --filter backend dev` listens on port 3001 (or env).
- curl/Postman: register → login → receive real JWT.

### First PR suggestion

`docker-compose` + User entity + AuthModule only.

**Depends on:** nothing.

---

## Phase 2 — Open Library

**Goal:** Real book search and details per assignment (with cache and rate limit).

### Tasks

1. `OpenLibraryService.search(q, page, limit)` → `search.json`.
2. `getWork(olid)` → `works/{olid}.json`.
3. LRU cache, **30 minutes** TTL (`open-library.cache.ts`).
4. Throttle: **max 1 request/second** to Open Library.
5. DTOs: `olid`, title, authors, description, cover URL.
6. `GET /books/search`, `GET /books/:olid`.

### Done when

- Guest search returns real books from OL.
- Repeat queries hit cache; outbound OL ≤ 1 req/s.

**Depends on:** Phase 1.

---

## Phase 3 — Domain data in PostgreSQL

**Goal:** Persist likes, comments, reading list; books identified only by `olid` (no Books table).

### Tasks

1. Entities: Like, Comment, ReadingListItem (+ unique like per user+olid).
2. Likes: like/unlike, count, paginated “my likes”.
3. Comments: CRUD, owner-only edit/delete, pagination by book and by user.
4. Reading list: statuses (want / reading / finished), filter, remove.
5. Users: profile, change username, change password (current password required).
6. Enrich book detail: `likesCount`, `isLiked`, `readingStatus` for logged-in user.
7. Guard mutations with JWT; public read for comments and like counts.

### Done when

- Data survives server restart.
- All user stories US-4–US-11 work via API (Postman is enough before Phase 4).

**Depends on:** Phase 1. Can run **in parallel with Phase 2** if two people work on the project.

---

## Phase 4 — Connect the frontend ✅

**Goal:** `apiClient` on all pages; Open Library `olid` in URLs.

### Completed

1. `frontend/.env` with `VITE_API_URL`.
2. `api/*` on axios + JWT in `auth-store`.
3. `Book.id` = `olid`; routes like `/books/OL123W`.
4. `queryClient.clear()` on logout.
5. Command palette: debounced API search.
6. Full flow: register → search → book → like → comment → dashboard.

**Depends on:** Phases 1, 2, 3.

---

## Phase 5 — Documentation & submission

**Goal:** Everything the PDF asks for in `docs/` and README.

### Tasks

1. Swagger at `/api/docs` (`docs/swagger.ts` + controller decorators).
2. README: how to run, Swagger link, docker-compose.
3. Fix `frontend/README.md` (NestJS, not Express).
4. Real ER diagram → `docs/database.jpeg` (User, Like, Comment, ReadingListItem).
5. Fill `docs/AI_USAGE.md`.
6. Screenshots → `docs/results.docx` (all main screens).

### Done when

- A reviewer can reproduce the app from README + Swagger alone.

**Depends on:** Phase 4.

---

## Phase 6 — Quality (optional)

**Goal:** Bonus points and calmer maintenance.

### Tasks

- Consistent API errors (`HttpExceptionFilter`).
- Error UI on all dashboard pages.
- Accessibility pass.
- `React.lazy` for dashboard routes.
- Backend supertest (auth + like).
- Frontend vitest (`LikeButton`, `CommentList`).
- CI: lint, typecheck, tests.

**Depends on:** Phase 5.

---

## Milestones ↔ user stories

| # | Milestone | User story | Phase |
|---|-----------|------------|-------|
| M1 | Auth works | US-1 | 1 |
| M2 | Guest search | US-2 | 2 |
| M3 | Book page + read comments | US-3 | 2 + 3 |
| M4 | Likes | US-4 | 3 + 4 |
| M5 | Write comments | US-5 | 3 + 4 |
| M6 | Reading list | US-6, US-7 | 3 + 4 |
| M7 | My likes & search my books | US-8, US-9 | 4 |
| M8 | Comment history | US-10 | 4 |
| M9 | Profile | US-11 | 4 |
| M10 | Ready to submit | Eval §7 | 5 |

---

## Recommended order (short)

1. **Phase 1** — without it, nothing else matters.  
2. **Phase 2 + 3** — OL and DB (parallel if possible).  
3. **Phase 4** — connect UI.  
4. **Phase 5** — submit.  
5. **Phase 6** — if you have time.

**Your very next task:** implement `backend/src/main.ts` + `AuthModule` + PostgreSQL, then switch only `frontend/src/api/auth.ts` to HTTP.

---

## Key files

| Area | Path |
|------|------|
| Backend entry | `backend/src/main.ts` |
| Auth | `backend/src/modules/auth/` |
| Open Library | `backend/src/integrations/open-library/` |
| Frontend API | `frontend/src/api/*.ts` |
| HTTP client | `frontend/src/lib/axios.ts` |
| Router | `frontend/src/routes/index.tsx` |

---

## Effort summary

| Phase | Days |
|-------|------|
| 1 | 3–5 |
| 2 | 2–4 |
| 3 | 4–6 |
| 4 | 3–5 |
| 5 | 1–2 |
| 6 | 2–4 (optional) |
| **Total** | **15–26** |

Frontend UI is largely ready; **backend and API integration** are the critical path to 100%.

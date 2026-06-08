# AI Usage

This project was developed with assistance from AI coding tools (Cursor IDE with Claude-based agents).

## Tools used

- **Cursor** — primary IDE with inline completion and agent mode for multi-file changes
- **GitHub Copilot-style workflows** — via Cursor agent for scaffolding and refactors

## Tasks where AI helped

| Area | How AI was used |
|------|-----------------|
| Backend scaffolding | NestJS modules, TypeORM entities, JWT auth, Open Library integration |
| Frontend UI | React components (shadcn/ui + Tailwind), pages, routing, React Query hooks |
| API wiring | Axios client, mappers, optimistic updates for likes and reading status |
| Tests | Backend e2e (supertest), frontend Vitest (LikeButton, CommentList) |
| Documentation | Swagger setup, README, ROADMAP, this file |
| Style guide | env-var validation, HttpExceptionFilter, ESLint rules for config isolation |
| Debugging | Monorepo turbo loop, missing workspace files, TypeScript project references |

## Impact on the process

**What sped up:** boilerplate (DTOs, UI primitives, CRUD endpoints), consistent error handling, and test harness setup.

**What still required manual review:** business rules (unique likes, comment ownership), Open Library throttling/caching semantics, UX flows in dashboard, and verifying E2E behavior against the assignment PDF.

AI did not replace understanding of requirements — it accelerated implementation after the architecture was chosen (NestJS + PostgreSQL + Vite React SPA).

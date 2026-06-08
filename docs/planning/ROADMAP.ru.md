# Онлайн-библиотека — Roadmap разработки (Русский)

> **Пара:** [English version](./ROADMAP.en.md)  
> **См. также:** [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) (технические детали), [FINAL_STATUS.md](./FINAL_STATUS.md)

**Дата:** 2026-06-08  
**Текущий прогресс:** ~100% тестового задания · Full-stack E2E готов

---

## Где вы сейчас

| Уже сделано | Осталось (опционально) |
|-------------|------------------------|
| NestJS API + PostgreSQL + JWT | Скриншоты в `docs/results.docx` |
| Open Library: поиск, кэш 30 мин, throttle 1 req/s | Доп. e2e / unit-тесты |
| Лайки, комментарии, список чтения в БД | Деплой (вне scope задания) |
| Фронт восстановлен и подключён к API | — |
| Swagger на `/api/docs` (все контроллеры) | — |
| Vitest + backend e2e | — |
| `docs/AI_USAGE.md`, `docs/database.jpeg` | — |
| Style guide: env-var, HttpExceptionFilter, `.nvmrc` | — |

**Стек работает end-to-end.** Для сдачи остаётся только `docs/results.docx` со скриншотами.

---

## Обзор этапов

```mermaid
flowchart LR
  P1[Фаза 1<br/>Backend + Auth]
  P2[Фаза 2<br/>Open Library]
  P3[Фаза 3<br/>Данные в БД]
  P4[Фаза 4<br/>Фронт → API]
  P5[Фаза 5<br/>Доки и сдача]
  P6[Фаза 6<br/>Качество опц.]
  P1 --> P2
  P1 --> P3
  P2 --> P4
  P3 --> P4
  P4 --> P5
  P5 --> P6
```

| Фаза | Суть | Срок | Открывает |
|------|------|------|-----------|
| 1 | NestJS + PostgreSQL + JWT | 3–5 дн. | Регистрация / вход (US-1) |
| 2 | Open Library: поиск и карточка | 2–4 дн. | Гость: поиск и книги (US-2, US-3) |
| 3 | Лайки, комменты, список чтения в БД | 4–6 дн. | US-4 – US-11 на сервере |
| 4 | Фронт на реальный API (`olid`) | 3–5 дн. | Полный E2E стек |
| 5 | Swagger, README, скриншоты | 1–2 дн. | Пакет на сдачу |
| 6 | Тесты, a11y, CI (опционально) | 2–4 дн. | Бонусные баллы |

**Итого (один разработчик):** примерно **15–26 рабочих дней**.

---

## Фаза 1 — Основа backend

**Цель:** Запускаемый API: регистрация, вход, JWT, PostgreSQL.

### Задачи

1. Поднять `backend/src/main.ts` — NestFactory, `ValidationPipe`, CORS для `http://localhost:5173`, префикс `/api`.
2. Собрать `AppModule`: Config, Database, Auth.
3. Сущность `User` (уникальный `username`, `passwordHash`, даты).
4. `docker-compose.yml` с PostgreSQL; описать в корневом `README.md`.
5. `AuthService`: регистрация (bcrypt), логин (JWT, например 7 дней).
6. Эндпоинты: `POST /auth/register`, `POST /auth/login`, `GET /auth/check-username`.
7. `JwtAuthGuard` + декоратор `@CurrentUser()`.
8. По желанию — сид пользователя `bookworm42`.
9. `GET /health`.

### Готово, когда

- `pnpm --filter backend dev` слушает порт 3001 (или из env).
- curl/Postman: регистрация → логин → настоящий JWT.

### Первый PR (рекомендация)

Только `docker-compose` + сущность User + AuthModule.

**Зависимости:** нет (старт здесь).

---

## Фаза 2 — Open Library

**Цель:** Реальный поиск и детали книг по ТЗ (кэш и лимит запросов).

### Задачи

1. `OpenLibraryService.search(q, page, limit)` → `search.json`.
2. `getWork(olid)` → `works/{olid}.json`.
3. LRU-кэш, TTL **30 минут** (`open-library.cache.ts`).
4. Throttle: **не больше 1 запроса в секунду** к Open Library.
5. DTO: `olid`, название, авторы, описание, обложка.
6. `GET /books/search`, `GET /books/:olid`.

### Готово, когда

- Гостевой поиск отдаёт реальные книги из OL.
- Повторные запросы идут из кэша; наружу ≤ 1 req/s.

**Зависимости:** фаза 1.

---

## Фаза 3 — Доменные данные в PostgreSQL

**Цель:** Лайки, комментарии, список чтения в БД; книга только по `olid` (таблицы Books нет).

### Задачи

1. Сущности: Like, Comment, ReadingListItem (+ уникальность лайка user+olid).
2. Лайки: поставить/убрать, счётчик, пагинация «мои лайки».
3. Комментарии: CRUD, правка/удаление только своих, пагинация по книге и по пользователю.
4. Список чтения: статусы (хочу / читаю / прочитал), фильтр, удаление.
5. Пользователь: профиль, смена логина, смена пароля (с текущим паролем).
6. В деталях книги: `likesCount`, `isLiked`, `readingStatus` для авторизованного.
7. Мутации под JWT; публичное чтение комментов и счётчика лайков.

### Готово, когда

- Данные переживают перезапуск сервера.
- US-4–US-11 работают через API (до фазы 4 достаточно Postman).

**Зависимости:** фаза 1. Можно **параллельно с фазой 2**, если два человека.

---

## Фаза 4 — Подключение фронтенда ✅

**Цель:** `apiClient` на всех страницах; в URL — `olid` Open Library.

### Выполнено

1. `frontend/.env` с `VITE_API_URL`.
2. `api/*` на axios + JWT в `auth-store`.
3. `Book.id` = `olid`; маршруты `/books/OL123W`.
4. `queryClient.clear()` при logout.
5. Command palette — API-поиск с debounce.
6. Полный сценарий: регистрация → поиск → книга → лайк → коммент → dashboard.

**Зависимости:** фазы 1, 2, 3.

---

## Фаза 5 — Документация и сдача

**Цель:** Всё, что PDF требует в `docs/` и README.

### Задачи

1. Swagger на `/api/docs` (`docs/swagger.ts` + декораторы на контроллерах).
2. README: запуск, ссылка на Swagger, docker-compose.
3. Поправить `frontend/README.md` (NestJS, не Express).
4. Настоящая ER-схема → `docs/database.jpeg`.
5. Заполнить `docs/AI_USAGE.md`.
6. Скриншоты → `docs/results.docx` (все ключевые экраны).

### Готово, когда

- Проверяющий поднимает проект только по README и Swagger.

**Зависимости:** фаза 4.

---

## Фаза 6 — Качество (опционально)

**Цель:** Бонус и спокойная поддержка кода.

### Задачи

- Единый формат ошибок API (`HttpExceptionFilter`).
- Ошибки на всех страницах dashboard.
- Доступность (a11y).
- `React.lazy` для маршрутов dashboard.
- supertest на backend (auth + like).
- vitest на фронте (`LikeButton`, `CommentList`).
- CI: lint, typecheck, tests.

**Зависимости:** фаза 5.

---

## Вехи ↔ user stories

| # | Веха | История | Фаза |
|---|------|---------|------|
| M1 | Авторизация | US-1 | 1 |
| M2 | Поиск гостя | US-2 | 2 |
| M3 | Страница книги + чтение комментов | US-3 | 2 + 3 |
| M4 | Лайки | US-4 | 3 + 4 |
| M5 | Написание комментов | US-5 | 3 + 4 |
| M6 | Список чтения | US-6, US-7 | 3 + 4 |
| M7 | Мои лайки и поиск по коллекции | US-8, US-9 | 4 |
| M8 | История комментариев | US-10 | 4 |
| M9 | Профиль | US-11 | 4 |
| M10 | Готово к сдаче | Оценка §7 | 5 |

---

## Порядок работ (кратко)

1. **Фаза 1** — без неё дальше некуда.  
2. **Фазы 2 и 3** — OL и БД (можно параллельно).  
3. **Фаза 4** — связать UI.  
4. **Фаза 5** — сдать.  
5. **Фаза 6** — если останется время.

**Следующий шаг:** `backend/src/main.ts` + `AuthModule` + PostgreSQL, затем только `frontend/src/api/auth.ts` на HTTP.

---

## Важные файлы

| Область | Путь |
|---------|------|
| Точка входа backend | `backend/src/main.ts` |
| Auth | `backend/src/modules/auth/` |
| Open Library | `backend/src/integrations/open-library/` |
| API фронта | `frontend/src/api/*.ts` |
| HTTP-клиент | `frontend/src/lib/axios.ts` |
| Роутер | `frontend/src/routes/index.tsx` |

---

## Оценка трудозатрат

| Фаза | Дней |
|------|------|
| 1 | 3–5 |
| 2 | 2–4 |
| 3 | 4–6 |
| 4 | 3–5 |
| 5 | 1–2 |
| 6 | 2–4 (опц.) |
| **Всего** | **15–26** |

UI на фронте в основном готов; **критический путь** — backend и интеграция API до 100% по ТЗ.

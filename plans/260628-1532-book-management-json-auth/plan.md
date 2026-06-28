# Plan: Book Management Website (JSON-mock, Auth)

**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind v4. Data = file `.json` (no DB).
**Auth:** register/login, bcrypt password hash, JWT in httpOnly cookie, route protection via middleware (jose).
**Books:** CRUD + search (title/author) + filter (genre). All authenticated users manage books.

## Phases

| # | Phase | Status |
|---|-------|--------|
| 01 | Scaffold + config (Next/TS/Tailwind, deps, JSON seed) | done |
| 02 | Data layer — json-store, users-store, books-store, types | done |
| 03 | Auth — hash/jwt/session lib + API routes + middleware | done |
| 04 | Books API — list/search/filter, create, get, update, delete | done |
| 05 | UI — layout, navbar, login/register, book list+search, new/edit forms | done |
| 06 | Tests (Vitest unit: stores + auth) + typecheck/build | done |
| 07 | Code review + docs + README | done |

## Key decisions
- Route Handlers (REST API) + client forms → JSON-mock data path is explicit & testable.
- `jose` for JWT (edge-compatible middleware); `bcryptjs` pure-JS hashing.
- Generic `json-store` reads/writes under `/data`; serialized writes to avoid races.
- `zod` validates all API inputs.

## Out of scope (YAGNI)
- Role/permission split (admin vs user), pagination, image upload, email verify, password reset.

## Open questions
- None blocking. Seed data + demo account provided in README.

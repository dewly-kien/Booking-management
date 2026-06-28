# Codebase Summary

Full-stack book management app. Next.js 15 App Router + TypeScript + Tailwind v4.
No database — data persisted to JSON files in `data/`.

## Architecture

```
Browser ──▶ Next.js (App Router)
            ├─ middleware.ts ........ verifies JWT cookie, guards /books, redirects
            ├─ Server Components .... pages read data + session server-side
            ├─ Client Components .... forms (auth, book) call REST API via fetch
            └─ Route Handlers ....... /api/* read/write JSON via lib/*-store
                                       │
                                       ▼
                              data/users.json, data/books.json
```

### Runtime split (important)
- `lib/auth.ts` — bcrypt password hashing. **Node runtime only.**
- `lib/jwt.ts` — jose sign/verify, cookie options. **Edge-safe** (imported by
  `middleware.ts`). Kept separate so bcrypt is never bundled into the Edge runtime.

## Layers

| Layer | Files | Responsibility |
| ----- | ----- | -------------- |
| Storage | `lib/json-store.ts` | Generic array-in-a-file store. `mutateCollection` serializes read-modify-write per collection (a promise queue) and writes atomically (temp file + rename) to prevent lost updates / corruption. `BOOK_DATA_DIR` env overrides the dir (used by tests). |
| Domain | `lib/users-store.ts`, `lib/books-store.ts` | Typed CRUD + queries. Email uniqueness and book mutations run inside `mutateCollection` (TOCTOU-safe). `updateUser()` supports name and passwordHash edits. Books support search (title/author) + genre filter. |
| Auth | `lib/auth.ts`, `lib/jwt.ts`, `lib/session.ts` | Hash/verify passwords; sign/verify HS256 JWT (alg pinned); `getCurrentUser()` reads the session cookie. On profile update, session JWT is re-signed with new name and cookie reset. |
| Validation | `lib/validation.ts` | zod schemas for register/login/book/profile. `profileSchema` requires name; newPassword ≥6 chars requires currentPassword. Unknown keys stripped (no mass-assignment). |
| API | `app/api/**/route.ts` | Thin handlers: auth-guard → validate → call store → JSON response with correct status codes. `PUT /api/auth/me` handles profile updates (name, password). |
| UI | `app/**/page.tsx`, `components/*` | Server pages render data; client forms post to the API and `router.refresh()`. New `/profile` page for name and password editing; Navbar links userName to /profile. |

## Security properties
- Passwords stored as bcrypt hashes; never returned to the client.
- Session = signed JWT in httpOnly, sameSite=lax cookie (secure in production).
- JWT verification pins `HS256`; `JWT_SECRET` must be ≥32 chars.
- Login returns an identical 401 for unknown-email and wrong-password (no user enumeration).
- `next` redirect param is restricted to same-site paths (no open redirect).

## Tests
`tests/` (Vitest, 27 tests): books-store (CRUD/search/filter/concurrency),
users-store (normalization/dedup/race/updateUser), auth (bcrypt + JWT round-trip/tamper),
validation (register/login/book/profile schemas).
Each test isolates storage via a temp `BOOK_DATA_DIR`.

## Known limitations (intentional)
No RBAC, pagination, rate limiting, multi-process storage, JWT revocation, or email change.
Password change does NOT revoke other devices' JWTs (stateless auth).
Single-process JSON store — demo/local scope only.
No avatar, account deletion, or multi-session management.

# 📚 Book Manager

A small full-stack **book management** web app with user authentication
(register / login). Built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS**.
There is **no database** — all data is stored in plain `.json` files under `data/`.

## Features

- **Auth**: register, login, logout. Passwords hashed with bcrypt; sessions are
  signed JWTs (jose) stored in an httpOnly cookie. Routes under `/books` are
  protected by middleware.
- **Books**: list, create, edit, delete.
- **Search & filter**: free-text search by title/author + filter by genre.
- **JSON storage**: `data/users.json` and `data/books.json`, with serialized,
  atomic (temp-file + rename) writes so concurrent requests don't corrupt or
  lose data.

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure the session secret
cp .env.example .env.local
#   then edit .env.local and set a JWT_SECRET of at least 32 characters

# 3. Run the dev server
npm run dev
#   open http://localhost:3000
```

### Demo account

A seeded account is available (created during testing):

```
email:    demo@example.com
password: secret123
```

Or click **Create one** on the login page to register your own.

## Scripts

| Command            | Description                                  |
| ------------------ | -------------------------------------------- |
| `npm run dev`      | Start the dev server (http://localhost:3000) |
| `npm run build`    | Production build (also type-checks + lints)  |
| `npm start`        | Run the production build                     |
| `npm test`         | Run the Vitest unit test suite               |
| `npm run typecheck`| Type-check without emitting                  |

## Project structure

```
book-management/
├── data/                     # JSON "database" (seeded)
│   ├── users.json
│   └── books.json
├── src/
│   ├── app/
│   │   ├── api/              # Route Handlers (REST API)
│   │   │   ├── auth/{register,login,logout,me}/route.ts
│   │   │   └── books/route.ts + books/[id]/route.ts
│   │   ├── books/           # list, /new, /[id]/edit pages
│   │   ├── login/ register/ # auth pages
│   │   ├── layout.tsx page.tsx globals.css
│   ├── components/          # navbar, auth-form, book-form, book-card, ...
│   ├── lib/
│   │   ├── json-store.ts    # generic file-backed store (serialized writes)
│   │   ├── users-store.ts books-store.ts
│   │   ├── auth.ts          # bcrypt password hashing (Node runtime)
│   │   ├── jwt.ts           # jose JWT helpers (Edge-safe)
│   │   ├── session.ts       # read current user from cookie
│   │   ├── validation.ts    # zod schemas
│   │   └── id.ts
│   ├── middleware.ts        # route protection + auth-page redirects
│   └── types/index.ts
├── tests/                   # Vitest unit tests
└── plans/                   # implementation plan
```

## API

All `/api/books*` endpoints require a valid session cookie (401 otherwise).

| Method | Path                  | Body                                            | Notes                       |
| ------ | --------------------- | ----------------------------------------------- | --------------------------- |
| POST   | `/api/auth/register`  | `{ name, email, password }`                     | Sets session cookie; 409 if email taken |
| POST   | `/api/auth/login`     | `{ email, password }`                           | Sets session cookie; 401 if invalid |
| POST   | `/api/auth/logout`    | —                                               | Clears session cookie       |
| GET    | `/api/auth/me`        | —                                               | Current user or 401         |
| GET    | `/api/books`          | — (`?search=`, `?genre=` query)                 | List + search/filter        |
| POST   | `/api/books`          | `{ title, author, genre, year, description }`   | Create (201)                |
| GET    | `/api/books/:id`      | —                                               | One book or 404             |
| PUT    | `/api/books/:id`      | `{ title, author, genre, year, description }`   | Update or 404               |
| DELETE | `/api/books/:id`      | —                                               | Delete or 404               |

## Notes & limitations (by design)

This is a deliberately scoped demo. Out of scope (YAGNI): role-based access
control, pagination, rate limiting, multi-process/clustered file storage, and
server-side session revocation (a deleted user's JWT stays valid until it
expires). The single-process JSON store is fine for local/demo use, not for
production scale.

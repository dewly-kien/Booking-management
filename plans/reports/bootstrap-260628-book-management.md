# Bootstrap Report — Book Manager

**Date:** 2026-06-28 · **Mode:** /ck:bootstrap --full

## Delivered
Full-stack book management web app, JSON-file storage (no DB), auth + book CRUD + search/filter.

**Stack:** Next.js 15 (App Router) + TS + Tailwind v4; bcryptjs + jose (JWT cookie); zod; Vitest.

## Verification
- `npm run build`: PASS (types + lint + edge middleware bundle).
- `npm test`: 18/18 PASS (stores, users, auth).
- Runtime curl smoke: register/login/logout, books CRUD, search, genre filter, 401 (no-auth), 409 (dup email), 401 (bad login) — all correct.

## Code review fixes applied
- Atomic JSON writes (temp + rename) — corruption window closed.
- JWT alg pinned to HS256; JWT_SECRET length guard (≥32).
- Logout cookie clears with full original attributes.
- Login `next` param restricted to same-site paths (open-redirect guard).
- `year` validation floor raised to 1000.

## Known limitations (intentional, YAGNI)
No RBAC / pagination / rate limiting / multi-process storage / JWT revocation.

## Open questions
- Account deletion / profile edit planned? If yes, `getCurrentUser` should verify against the user store (JWT-only trust becomes a gap once users can be deleted).
- Push to a remote? No git remote configured; only a local repo exists.

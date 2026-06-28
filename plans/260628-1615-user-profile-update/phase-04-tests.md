---
phase: 4
title: "Tests"
status: completed
priority: P2
effort: "1h"
dependencies: [1, 2, 3]
---

# Phase 4: Tests

## Overview
Unit tests for `updateUser` and `profileSchema`, plus a runtime smoke check of the
`PUT /api/auth/me` flow. Match existing Vitest patterns (temp `BOOK_DATA_DIR` isolation).

## Requirements
- Functional: cover the new store + validation logic and the password-change verify path.
- Non-functional: no fake passing; tests fail without the Phase 1–2 code.

## Architecture
- Extend `tests/users-store.test.ts` with `updateUser` cases (reuse `useTempDataDir`/`cleanupDataDir` helpers).
- New `tests/validation.test.ts` for `profileSchema` (`safeParse` success/failure assertions).
- API path: covered by a manual curl smoke run (consistent with bootstrap — no route-level test harness exists). Optionally documented in plan only.

## Related Code Files
- Modify: `tests/users-store.test.ts`
- Create: `tests/validation.test.ts`

## Implementation Steps
1. `updateUser` tests: (a) update name only — email/createdAt/id unchanged; (b) update passwordHash only — name unchanged; (c) missing id → `undefined`; (d) name trimmed.
2. `profileSchema` tests: name-only ok; empty name fails; `newPassword:"123"` fails (min 6); `newPassword` without `currentPassword` fails; valid full change passes.
3. Run `npm test` → expect all green (prior 18 + new).
4. Runtime smoke (manual, document result): start server, login, `PUT /api/auth/me` name change → 200 + new name in response; password change with wrong current → 401; with correct → re-login old fails / new works. Reset seed `data/users.json` afterward if polluted.

## Success Criteria
- [ ] New `updateUser` tests pass and fail without Phase 1 code
- [ ] `profileSchema` refine cases all asserted
- [ ] `npm test` fully green; `npm run build` clean
- [ ] Smoke run confirms cookie re-issue (header name updates) and password verify

## Risk Assessment
- Seed pollution from smoke test → restore `data/users.json` (keep `demo@example.com`) after, as done in bootstrap.

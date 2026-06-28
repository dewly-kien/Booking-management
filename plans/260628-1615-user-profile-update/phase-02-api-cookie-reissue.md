---
phase: 2
title: "API & Cookie Reissue"
status: completed
priority: P1
effort: "1.5h"
dependencies: [1]
---

# Phase 2: API & Cookie Reissue

## Overview
Add `PUT` to `/api/auth/me`: update the current user's name/password and **re-issue the
session cookie** with the new name (Option A). Verifies the current password before any
password change.

## Requirements
- Functional: authenticated user updates name and optionally password; on success cookie re-signed.
- Non-functional: 401 if not authed; 401 if current password wrong; never leak `passwordHash`; same status-code conventions as existing routes.

## Architecture
Flow:
1. `getCurrentUser()` → 401 if null.
2. Parse + `profileSchema.safeParse` → 400 on failure (`firstError`).
3. Load full record: `findUserById(session.id)` → 401 if missing (zombie token edge).
4. If `newPassword` present: `verifyPassword(currentPassword, user.passwordHash)` → 401 `"Current password is incorrect"` if false; else `hashPassword(newPassword)`.
5. `updateUser(user.id, { name, passwordHash? })`.
6. Re-sign: `createSessionToken(updatedUser)`; `res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)`.
7. Return `{ user: { id, email, name } }` (field-by-field, no spread).

Note: `GET /api/auth/me` stays unchanged in the same file.

## Related Code Files
- Modify: `src/app/api/auth/me/route.ts` — add `PUT`
- Read for context: `src/lib/session.ts`, `src/lib/auth.ts`, `src/lib/jwt.ts`, `src/lib/users-store.ts`

## Implementation Steps
1. Import: `getCurrentUser`, `findUserById`, `updateUser`, `hashPassword`, `verifyPassword`, `createSessionToken`, `SESSION_COOKIE`, `sessionCookieOptions`, `profileSchema`, `firstError`.
2. Add `export async function PUT(request: Request)` implementing the flow above.
3. Keep error messages consistent with existing routes (e.g. `"Unauthorized"`, validation via `firstError`).
4. `npm run build` to confirm types + route compile.

## Success Criteria
- [ ] `PUT /api/auth/me` with no session → 401
- [ ] Name-only update → 200, cookie reset, response carries new name
- [ ] Password change with correct current → 200; old password fails login afterward, new works
- [ ] Password change with wrong current → 401, no mutation
- [ ] Invalid body (empty name / short newPassword) → 400
- [ ] Response body never includes `passwordHash`

## Risk Assessment
- Re-issuing cookie with stale data → mitigated by signing from `updateUser`'s returned record, not the pre-update session.
- Password change does not revoke other devices' tokens (stateless JWT) → documented as out-of-scope limitation.

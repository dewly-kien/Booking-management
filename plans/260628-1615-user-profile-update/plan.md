---
title: "User Profile Update"
description: "Edit display name + change password via a /profile page reachable from the header name. JWT re-issued on update (Option A)."
status: completed
priority: P2
branch: "main"
tags: [auth, profile, ui]
blockedBy: []
blocks: []
created: "2026-06-28T09:21:26.253Z"
createdBy: "ck:plan"
source: skill
---

# User Profile Update

## Overview

Let a signed-in user edit their **display name** and **change password** on a dedicated
`/profile` page, reached by clicking their name in the header. Email is immutable.

**Core decision (Option A):** on a successful update the API **re-signs the session JWT**
(new name) and resets the cookie, so the header reflects the new name immediately after
`router.refresh()` — no logout needed. `getCurrentUser()` stays JWT-only (unchanged).

## Phases

| Phase | Name | Status |
|-------|------|--------|
| 1 | [Data & Validation](./phase-01-data-validation.md) | Complete |
| 2 | [API & Cookie Reissue](./phase-02-api-cookie-reissue.md) | Complete |
| 3 | [UI & Middleware](./phase-03-ui-middleware.md) | Complete |
| 4 | [Tests](./phase-04-tests.md) | Complete |

## Scope

**In:** edit name, change password (current + new), `/profile` page, header name → link, middleware guard, unit tests.
**Out (YAGNI):** email change, avatar, account deletion, invalidating other sessions on password change, server-side session revocation.

## Key constraints (from codebase)
- `getCurrentUser()` returns `PublicUser` (no `passwordHash`) → password verify needs a full load via `findUserById`.
- All store writes go through `mutateCollection` (serialized, atomic) — `updateUser` must too.
- `createSessionToken(user)` already exists in `src/lib/jwt.ts`; reuse it to re-issue.
- zod strips unknown keys (no mass-assignment); keep that.

## Dependencies
Builds on completed bootstrap plan `260628-1532-book-management-json-auth`. No blocking relationship (additive change).

---
phase: 1
title: "Data & Validation"
status: completed
priority: P1
effort: "1h"
dependencies: []
---

# Phase 1: Data & Validation

## Overview
Add a serialized `updateUser` to the users store and a zod `profileSchema` for the
profile form, covering the optional password-change block.

## Requirements
- Functional: update a user's `name` and/or `passwordHash` by id; validate profile input incl. conditional password change.
- Non-functional: TOCTOU-safe (inside `mutateCollection`); no `passwordHash` exposure; unknown keys stripped.

## Architecture
- `updateUser(id, patch)` reads → finds by id → merges `{ name?, passwordHash? }` → writes. Returns updated `User` or `undefined` if not found.
- `profileSchema`: `name` required; `currentPassword`/`newPassword` optional. `.refine()`: if `newPassword` present → `currentPassword` required and `newPassword` ≥ 6. (Email NOT in schema — immutable.)

## Related Code Files
- Modify: `src/lib/users-store.ts` — add `updateUser`
- Modify: `src/lib/validation.ts` — add `profileSchema` + `ProfileInput` type

## Implementation Steps
1. In `users-store.ts`, add:
   ```ts
   export async function updateUser(
     id: string,
     patch: { name?: string; passwordHash?: string },
   ): Promise<User | undefined> {
     return mutateCollection<User, User | undefined>("users", (users) => {
       const i = users.findIndex((u) => u.id === id);
       if (i === -1) return { items: users, result: undefined };
       const updated: User = {
         ...users[i],
         ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
         ...(patch.passwordHash !== undefined ? { passwordHash: patch.passwordHash } : {}),
       };
       const next = [...users];
       next[i] = updated;
       return { items: next, result: updated };
     });
   }
   ```
   (Reuse the existing `COLLECTION` constant rather than the literal `"users"`.)
2. In `validation.ts`, add:
   ```ts
   export const profileSchema = z
     .object({
       name: z.string().trim().min(1, "Name is required").max(80),
       currentPassword: z.string().optional(),
       newPassword: z.string().optional(),
     })
     .refine((d) => !d.newPassword || (d.newPassword.length >= 6), {
       message: "New password must be at least 6 characters",
       path: ["newPassword"],
     })
     .refine((d) => !d.newPassword || !!d.currentPassword, {
       message: "Current password is required to set a new password",
       path: ["currentPassword"],
     });
   export type ProfileInput = z.infer<typeof profileSchema>;
   ```

## Success Criteria
- [ ] `updateUser` updates name and/or hash, returns `undefined` for missing id
- [ ] `updateUser` does not clobber untouched fields (email, createdAt, id)
- [ ] `profileSchema` rejects: empty name; `newPassword` < 6; `newPassword` without `currentPassword`
- [ ] `profileSchema` accepts name-only change (no password fields)
- [ ] `npm run typecheck` clean

## Risk Assessment
- Partial-patch bug clobbering fields → mitigated by spreading existing record first + conditional field merge. Covered by tests in Phase 4.

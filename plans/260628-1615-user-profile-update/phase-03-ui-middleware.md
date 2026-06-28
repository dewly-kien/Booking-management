---
phase: 3
title: "UI & Middleware"
status: completed
priority: P1
effort: "1.5h"
dependencies: [2]
---

# Phase 3: UI & Middleware

## Overview
Make the header name a link to `/profile`, build the `/profile` page + client form, and
protect `/profile` in middleware.

## Requirements
- Functional: click header name → `/profile`; form prefilled with name + read-only email; submit updates via `PUT /api/auth/me`; header name updates immediately on success.
- Non-functional: match existing component/page patterns (Tailwind classes, server page + client form); accessible labels; unauth → redirect `/login`.

## Architecture
- `navbar.tsx` (server): wrap name `<span>` in `<Link href="/profile">` with hover style. Keep `LogoutButton`.
- `profile/page.tsx` (server): `getCurrentUser()` → redirect `/login` if null → `<Navbar>` + `<ProfileForm user={user} />`.
- `profile-form.tsx` (client): mirrors `book-form.tsx` structure. Fields: `name` (prefilled), `email` (disabled, display-only), `currentPassword`, `newPassword` (optional, in a "Change password" block). On submit `PUT /api/auth/me`; on success → `router.refresh()` + inline success message, clear password fields; on error → show `data.error`.
- `middleware.ts`: add `/profile` to the `matcher` array and to the protected-path check (`pathname.startsWith("/profile")` alongside `/books`). Logged-out users get redirected to `/login?next=/profile`.

## Related Code Files
- Modify: `src/components/navbar.tsx`
- Modify: `src/middleware.ts`
- Create: `src/app/profile/page.tsx`
- Create: `src/components/profile-form.tsx`
- Read for context: `src/components/book-form.tsx`, `src/components/auth-form.tsx` (patterns)

## Implementation Steps
1. `navbar.tsx`: replace the static name span with
   `<Link href="/profile" className="... hover:underline">{userName}</Link>`.
2. Create `profile/page.tsx` (server) following `books/new/page.tsx` shape (back-link optional).
3. Create `profile-form.tsx` (client): reuse `inputClass` style; success state via `useState`; on success `router.refresh()` so the server-rendered Navbar re-reads the new cookie.
4. `middleware.ts`: extend protected check + `config.matcher` to include `/profile` and `/profile/:path*` (single page so `/profile` is enough).
5. `npm run build`.

## Success Criteria
- [ ] Header name is a link; clicking it lands on `/profile`
- [ ] `/profile` while logged out → redirect `/login?next=/profile`
- [ ] Email field shown read-only; name prefilled
- [ ] Save name → success message + header shows new name without reload/logout
- [ ] Password block: wrong current → error shown; correct → success, fields cleared
- [ ] No layout/style regressions on existing pages

## Risk Assessment
- Header not refreshing → mitigated by `router.refresh()` (re-renders server Navbar from updated cookie).
- Password autofill quirks → set `autoComplete="current-password"` / `"new-password"` like `auth-form.tsx`.

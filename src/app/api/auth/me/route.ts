import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { findUserById, updateUser } from "@/lib/users-store";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { profileSchema, firstError } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

/**
 * Update the current user's name and (optionally) password. On success the
 * session JWT is re-signed with the new name and the cookie reset, so the
 * server-rendered header reflects the change immediately after router.refresh().
 */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }

  // Full load is required: getCurrentUser() is JWT-only (no passwordHash).
  const user = await findUserById(session.id);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, currentPassword, newPassword } = parsed.data;

  let passwordHash: string | undefined;
  if (newPassword) {
    const ok = await verifyPassword(currentPassword as string, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 401 },
      );
    }
    passwordHash = await hashPassword(newPassword);
  }

  const updated = await updateUser(user.id, { name, passwordHash });
  if (!updated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = await createSessionToken(updated);
  const res = NextResponse.json({
    user: { id: updated.id, email: updated.email, name: updated.name },
  });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
}

import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./jwt";
import type { PublicUser } from "@/types";

/**
 * Read the current user from the session cookie (server-side only).
 * Returns null when there is no valid session.
 */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    createdAt: "",
  };
}

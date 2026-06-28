import bcrypt from "bcryptjs";

/**
 * Password hashing (Node runtime only — bcryptjs).
 * Session/JWT helpers live in jwt.ts (edge-safe) and are re-exported here so
 * server-side callers can import everything auth-related from one place.
 */

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export {
  SESSION_COOKIE,
  sessionCookieOptions,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "./jwt";

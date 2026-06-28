import { randomUUID } from "crypto";

/** Short, prefixed, collision-resistant id (e.g. "bk_a1b2c3d4"). */
export function createId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

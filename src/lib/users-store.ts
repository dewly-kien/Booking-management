import { readCollection, mutateCollection } from "./json-store";
import { createId } from "./id";
import type { User } from "@/types";

const COLLECTION = "users";

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const users = await readCollection<User>(COLLECTION);
  const normalized = email.trim().toLowerCase();
  return users.find((u) => u.email === normalized);
}

export async function findUserById(id: string): Promise<User | undefined> {
  const users = await readCollection<User>(COLLECTION);
  return users.find((u) => u.id === id);
}

/**
 * Create a user. Throws "EMAIL_TAKEN" if the email already exists.
 * Uniqueness is checked inside the serialized mutation to avoid a TOCTOU race.
 */
export async function createUser(input: {
  email: string;
  name: string;
  passwordHash: string;
}): Promise<User> {
  const email = input.email.trim().toLowerCase();

  return mutateCollection<User, User>(COLLECTION, (users) => {
    if (users.some((u) => u.email === email)) {
      throw new Error("EMAIL_TAKEN");
    }
    const user: User = {
      id: createId("usr"),
      email,
      name: input.name.trim(),
      passwordHash: input.passwordHash,
      createdAt: new Date().toISOString(),
    };
    return { items: [...users, user], result: user };
  });
}

/**
 * Update a user's name and/or password hash by id. Runs inside the serialized
 * mutation so it is TOCTOU-safe. Untouched fields (email, createdAt, id) are
 * preserved. Returns the updated user, or undefined if no user has that id.
 */
export async function updateUser(
  id: string,
  patch: { name?: string; passwordHash?: string },
): Promise<User | undefined> {
  return mutateCollection<User, User | undefined>(COLLECTION, (users) => {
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

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createUser, findUserByEmail, findUserById, updateUser } from "@/lib/users-store";
import { useTempDataDir, cleanupDataDir } from "./helpers";

let dir: string;

beforeEach(async () => {
  dir = await useTempDataDir();
});
afterEach(async () => {
  await cleanupDataDir(dir);
});

describe("users-store", () => {
  it("creates a user and normalizes email", async () => {
    const user = await createUser({
      email: "  Alice@A.COM ",
      name: "Alice",
      passwordHash: "hash",
    });
    expect(user.id).toMatch(/^usr_/);
    expect(user.email).toBe("alice@a.com");
  });

  it("finds users by email (normalized) and id", async () => {
    const user = await createUser({
      email: "bob@example.com",
      name: "Bob",
      passwordHash: "hash",
    });
    expect((await findUserByEmail("BOB@example.com"))?.id).toBe(user.id);
    expect((await findUserById(user.id))?.email).toBe("bob@example.com");
  });

  it("rejects duplicate emails", async () => {
    await createUser({ email: "dup@example.com", name: "A", passwordHash: "h" });
    await expect(
      createUser({ email: "dup@example.com", name: "B", passwordHash: "h" }),
    ).rejects.toThrow("EMAIL_TAKEN");
  });

  it("rejects duplicate emails under concurrent creation", async () => {
    const results = await Promise.allSettled([
      createUser({ email: "race@example.com", name: "A", passwordHash: "h" }),
      createUser({ email: "race@example.com", name: "B", passwordHash: "h" }),
    ]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    expect(fulfilled.length).toBe(1);
  });

  it("updates name only, preserving other fields", async () => {
    const user = await createUser({
      email: "name@example.com",
      name: "Old",
      passwordHash: "hash",
    });
    const updated = await updateUser(user.id, { name: "New" });
    expect(updated?.name).toBe("New");
    expect(updated?.email).toBe(user.email);
    expect(updated?.passwordHash).toBe(user.passwordHash);
    expect(updated?.createdAt).toBe(user.createdAt);
    expect(updated?.id).toBe(user.id);
  });

  it("updates passwordHash only, preserving the name", async () => {
    const user = await createUser({
      email: "pw@example.com",
      name: "Keep",
      passwordHash: "old-hash",
    });
    const updated = await updateUser(user.id, { passwordHash: "new-hash" });
    expect(updated?.passwordHash).toBe("new-hash");
    expect(updated?.name).toBe("Keep");
  });

  it("trims the updated name", async () => {
    const user = await createUser({
      email: "trim@example.com",
      name: "X",
      passwordHash: "h",
    });
    const updated = await updateUser(user.id, { name: "  Spaced  " });
    expect(updated?.name).toBe("Spaced");
  });

  it("returns undefined for a missing id", async () => {
    expect(await updateUser("usr_missing", { name: "Nope" })).toBeUndefined();
  });
});

import { describe, it, expect, beforeAll } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { createSessionToken, verifySessionToken } from "@/lib/jwt";

beforeAll(() => {
  process.env.JWT_SECRET = "test-secret-value-for-vitest-at-least-32-chars";
});

const user = { id: "usr_1", email: "a@example.com", name: "Alice", createdAt: "" };

describe("password hashing", () => {
  it("hashes and verifies a correct password", async () => {
    const hash = await hashPassword("s3cret!");
    expect(hash).not.toBe("s3cret!");
    expect(await verifyPassword("s3cret!", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("s3cret!");
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
});

describe("session tokens", () => {
  it("round-trips a valid token", async () => {
    const token = await createSessionToken(user);
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("usr_1");
    expect(payload?.email).toBe("a@example.com");
    expect(payload?.name).toBe("Alice");
  });

  it("returns null for a tampered token", async () => {
    const token = await createSessionToken(user);
    expect(await verifySessionToken(token + "tamper")).toBeNull();
  });

  it("returns null for garbage", async () => {
    expect(await verifySessionToken("not-a-jwt")).toBeNull();
  });
});

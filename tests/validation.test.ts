import { describe, it, expect } from "vitest";
import { profileSchema } from "@/lib/validation";

describe("profileSchema", () => {
  it("accepts a name-only change (no password fields)", () => {
    const result = profileSchema.safeParse({ name: "Alice" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty name", () => {
    const result = profileSchema.safeParse({ name: "  " });
    expect(result.success).toBe(false);
  });

  it("rejects a newPassword shorter than 6 characters", () => {
    const result = profileSchema.safeParse({
      name: "Alice",
      currentPassword: "current",
      newPassword: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a newPassword without a currentPassword", () => {
    const result = profileSchema.safeParse({
      name: "Alice",
      newPassword: "longenough",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid full password change", () => {
    const result = profileSchema.safeParse({
      name: "Alice",
      currentPassword: "oldsecret",
      newPassword: "newsecret",
    });
    expect(result.success).toBe(true);
  });
});

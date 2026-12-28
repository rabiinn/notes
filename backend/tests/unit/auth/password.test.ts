import { describe, it, expect } from "vitest";

import { hashPassword, verifyPassword } from "../../../src/modules/auth/password.ts";

describe("Password security", () => {
  const password = "ExamplePassword123!";

  it("should hash passwords using Argon2id", async () => {
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash).toMatch(/^\$argon2id\$/);
  });

  it("should generate different hashes for the same password", async () => {
    const firstHash = await hashPassword(password);
    const secondHash = await hashPassword(password);

    expect(firstHash).not.toBe(secondHash);
  });

  it("should verify the correct password", async () => {
    const hash = await hashPassword(password);

    const result = await verifyPassword(password, hash);

    expect(result).toBe(true);
  });

  it("should reject an incorrect password", async () => {
    const hash = await hashPassword(password);

    const result = await verifyPassword("wrong-password", hash);

    expect(result).toBe(false);
  });
});

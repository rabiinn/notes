import { describe, it, expect, vi } from "vitest";
import { generateVerificationToken, hashVerificationToken } from "../../../src/modules/auth/verification-token.ts";

describe("Email verification tokens", () => {
  it("should generate a 64-character hexadecimal token", () => {
    const { token } = generateVerificationToken();

    expect(token).toMatch(/^[a-f0-9]{64}$/);
  });

  it("should generate different tokens on each call", () => {
    const first = generateVerificationToken();
    const second = generateVerificationToken();

    expect(first.token).not.toBe(second.token);
  });

  it("should hash tokens using SHA-256", () => {
    const hash = hashVerificationToken("abc");

    expect(hash).toBe("ba7816bf8f01cfea414140de5dae2223" + "b00361a396177a9cb410ff61f20015ad");
  });

  it("should return a hash matching the generated token", () => {
    const { token, tokenHash } = generateVerificationToken();

    expect(tokenHash).toBe(hashVerificationToken(token));
    expect(tokenHash).not.toBe(token);
  });

  it("should generate different hashes for different tokens", () => {
    const firstHash = hashVerificationToken("token-one");
    const secondHash = hashVerificationToken("token-two");

    expect(firstHash).not.toBe(secondHash);
  });

  it("should expire exactly after 24 hours", () => {
    vi.useFakeTimers();

    try {
      const now = new Date("2026-01-01T12:00:00Z");
      vi.setSystemTime(now);

      const { expiresAt } = generateVerificationToken();

      expect(expiresAt).toEqual(new Date("2026-01-02T12:00:00Z"));
    } finally {
      vi.useRealTimers();
    }
  });
});

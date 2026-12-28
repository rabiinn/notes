import { describe, it, expect } from "vitest";
import { checkPasswordStrength, MIN_PASSWORD_SCORE } from "../../../src/features/auth/password.strength.ts";

describe("Password strength", () => {
  it("should reject common passwords", () => {
    const result = checkPasswordStrength("password123");

    expect(result.score).toBeLessThan(MIN_PASSWORD_SCORE);
  });

  it("should reject predictable passwords", () => {
    const result = checkPasswordStrength("123456789012345");

    expect(result.score).toBeLessThan(MIN_PASSWORD_SCORE);
  });

  it("should accept strong passwords", () => {
    const result = checkPasswordStrength("vR9!mK2#xP7@qL4$");

    expect(result.score).toBeGreaterThanOrEqual(MIN_PASSWORD_SCORE);
  });

  it("should consider the username when estimating password strength", () => {
    const username = "rabinexample";
    const password = "rabinexample2026!";

    const withoutUserInput = checkPasswordStrength(password);

    const withUserInput = checkPasswordStrength(password, [username]);

    expect(withUserInput.guesses).toBeLessThan(withoutUserInput.guesses);
  });

  it("should require a minimum strength score of 3", () => {
    expect(MIN_PASSWORD_SCORE).toBe(3);
  });
});

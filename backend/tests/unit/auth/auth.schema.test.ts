import { describe, it, expect } from "vitest";

import {
  registrationSchema,
  emailVerificationSchema,
  resendVerificationSchema,
} from "../../../src/modules/auth/auth.schema.ts";

describe("Registration schema", () => {
  const validInput = {
    username: "testuser",
    email: "test@example.com",
    password: "vR9!mK2#xP7@qL4$",
  };

  it("should accept valid registration data", () => {
    const result = registrationSchema.safeParse(validInput);

    expect(result.success).toBe(true);
  });

  it("should normalize username and email", () => {
    const result = registrationSchema.parse({
      ...validInput,
      username: " TestUser ",
      email: " TEST@EXAMPLE.COM ",
    });

    expect(result.username).toBe("testuser");
    expect(result.email).toBe("test@example.com");
  });

  it.each(["ab", "a".repeat(33), "test user", "user<script>"])("should reject invalid username: %s", (username) => {
    const result = registrationSchema.safeParse({
      ...validInput,
      username,
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid email addresses", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("should reject passwords shorter than 15 characters", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      password: "vR9!mK2#xP7@qL",
    });

    expect(result.success).toBe(false);
  });

  it("should reject passwords longer than 128 characters", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      password: "a".repeat(129),
    });

    expect(result.success).toBe(false);
  });

  it("should reject weak passwords despite sufficient length", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      password: "123456789012345",
    });

    expect(result.success).toBe(false);
  });

  it("should preserve password whitespace", () => {
    const password = ` ${validInput.password} `;

    const result = registrationSchema.parse({
      ...validInput,
      password,
    });

    expect(result.password).toBe(password);
  });

  it("should reject client-supplied roles", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      role: "WRITE",
    });

    expect(result.success).toBe(false);
  });

  it("should reject missing required fields", () => {
    expect(registrationSchema.safeParse({}).success).toBe(false);
  });
});

describe("Email verification schema", () => {
  it("should accept a valid hexadecimal token", () => {
    const result = emailVerificationSchema.safeParse({
      token: "a".repeat(64),
    });

    expect(result.success).toBe(true);
  });

  it.each(["", "a".repeat(63), "a".repeat(65), "g".repeat(64)])(
    "should reject invalid verification token: %s",
    (token) => {
      const result = emailVerificationSchema.safeParse({
        token,
      });

      expect(result.success).toBe(false);
    },
  );

  it("should reject missing tokens", () => {
    expect(emailVerificationSchema.safeParse({}).success).toBe(false);
  });
});

describe("Resend verification schema", () => {
  it("should accept a valid email address", () => {
    const result = resendVerificationSchema.safeParse({
      email: "test@example.com",
    });

    expect(result.success).toBe(true);
  });

  it("should normalize email addresses", () => {
    const result = resendVerificationSchema.parse({
      email: " TEST@EXAMPLE.COM ",
    });

    expect(result.email).toBe("test@example.com");
  });

  it("should reject invalid email addresses", () => {
    const result = resendVerificationSchema.safeParse({
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("should reject missing email addresses", () => {
    expect(resendVerificationSchema.safeParse({}).success).toBe(false);
  });
});

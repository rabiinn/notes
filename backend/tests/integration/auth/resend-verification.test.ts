import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../../../src/app.ts";
import { db } from "../../../src/db/index.ts";
import { emailVerificationTokens } from "../../../src/db/schema.ts";
import { sendVerificationEmail } from "../../../src/modules/auth/auth.email.ts";
import { hashVerificationToken } from "../../../src/modules/auth/verification-token.ts";

describe("POST /api/auth/resend-verification", () => {
  const validInput = {
    username: "testuser",
    email: "test@example.com",
    password: "vR9!mK2#xP7@qL4$",
  };

  const genericMessage = "If an unverified account exists, a verification email will be sent.";

  function getLatestToken(): string {
    const token = vi.mocked(sendVerificationEmail).mock.lastCall?.[1];

    if (!token) {
      throw new Error("Verification token was not generated");
    }

    return token;
  }

  async function registerUser(): Promise<string> {
    await request(app).post("/api/auth/register").send(validInput).expect(201);

    return getLatestToken();
  }

  const resend = (email: string) => request(app).post("/api/auth/resend-verification").send({ email });

  const verify = (token: string) => request(app).post("/api/auth/verify-email").send({ token });

  it("should resend a verification email", async () => {
    await registerUser();

    const response = await resend(validInput.email).expect(202);

    expect(response.body.message).toBe(genericMessage);
    expect(sendVerificationEmail).toHaveBeenCalledTimes(2);
  });

  it("should generate a new verification token", async () => {
    const oldToken = await registerUser();

    await resend(validInput.email).expect(202);

    const newToken = getLatestToken();

    expect(newToken).not.toBe(oldToken);

    const tokens = await db.select().from(emailVerificationTokens);

    expect(tokens).toHaveLength(1);
    expect(tokens[0]?.tokenHash).toBe(hashVerificationToken(newToken));
  });

  it("should invalidate the previous token", async () => {
    const oldToken = await registerUser();

    await resend(validInput.email).expect(202);

    await verify(oldToken).expect(400);
  });

  it("should allow verification using the new token", async () => {
    await registerUser();

    await resend(validInput.email).expect(202);

    const newToken = getLatestToken();

    await verify(newToken).expect(200);
  });

  it("should renew expired verification tokens", async () => {
    await registerUser();

    await db.update(emailVerificationTokens).set({
      expiresAt: new Date(Date.now() - 60_000),
    });

    await resend(validInput.email).expect(202);

    const [verification] = await db.select().from(emailVerificationTokens);

    expect(verification!.expiresAt.getTime()).toBeGreaterThan(Date.now());

    await verify(getLatestToken()).expect(200);
  });

  it("should not send emails to verified accounts", async () => {
    const token = await registerUser();

    await verify(token).expect(200);

    const response = await resend(validInput.email).expect(202);

    expect(response.body.message).toBe(genericMessage);
    expect(sendVerificationEmail).toHaveBeenCalledOnce();

    expect(await db.select().from(emailVerificationTokens)).toHaveLength(0);
  });

  it("should return a generic response for unknown accounts", async () => {
    const response = await resend("unknown@example.com").expect(202);

    expect(response.body.message).toBe(genericMessage);
    expect(sendVerificationEmail).not.toHaveBeenCalled();

    expect(await db.select().from(emailVerificationTokens)).toHaveLength(0);
  });

  it("should reject invalid email addresses", async () => {
    await resend("invalid-email").expect(400);

    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should reject missing email addresses", async () => {
    await request(app).post("/api/auth/resend-verification").send({}).expect(400);

    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should enforce resend verification rate limits", async () => {
    await registerUser();

    for (let i = 0; i < 3; i++) {
      await resend(validInput.email).expect(202);
    }

    await resend(validInput.email).expect(429);

    expect(sendVerificationEmail).toHaveBeenCalledTimes(4);
  });
});

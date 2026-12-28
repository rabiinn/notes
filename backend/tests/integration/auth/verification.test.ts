import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { eq } from "drizzle-orm";
import app from "../../../src/app.ts";
import { db } from "../../../src/db/index.ts";
import { users, emailVerificationTokens } from "../../../src/db/schema.ts";
import { sendVerificationEmail } from "../../../src/modules/auth/auth.email.ts";

describe("POST /api/auth/verify-email", () => {
  const validInput = {
    username: "testuser",
    email: "test@example.com",
    password: "vR9!mK2#xP7@qL4$",
  };

  async function registerUser(): Promise<string> {
    await request(app).post("/api/auth/register").send(validInput).expect(201);

    const token = vi.mocked(sendVerificationEmail).mock.calls[0]?.[1];

    if (!token) {
      throw new Error("Verification token was not generated");
    }

    return token;
  }

  const verify = (token: string) => request(app).post("/api/auth/verify-email").send({ token });

  it("should verify an account using a valid token", async () => {
    const token = await registerUser();

    await verify(token).expect(200);

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    expect(user).toBeDefined();
    expect(user?.emailVerifiedAt).toBeInstanceOf(Date);
  });

  it("should delete the token after successful verification", async () => {
    const token = await registerUser();

    await verify(token).expect(200);

    const tokens = await db.select().from(emailVerificationTokens);

    expect(tokens).toHaveLength(0);
  });

  it("should reject a previously used token", async () => {
    const token = await registerUser();

    await verify(token).expect(200);
    await verify(token).expect(400);
  });

  it("should reject expired tokens", async () => {
    const token = await registerUser();

    await db.update(emailVerificationTokens).set({
      expiresAt: new Date(Date.now() - 60_000),
    });

    await verify(token).expect(400);

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    expect(user?.emailVerifiedAt).toBeNull();
  });

  it("should reject unknown tokens", async () => {
    await registerUser();

    await verify("a".repeat(64)).expect(400);

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    expect(user?.emailVerifiedAt).toBeNull();
  });

  it("should reject malformed tokens", async () => {
    await verify("invalid-token").expect(400);
  });

  it("should reject missing tokens", async () => {
    await request(app).post("/api/auth/verify-email").send({}).expect(400);
  });

  it("should allow only one concurrent verification", async () => {
    const token = await registerUser();

    const responses = await Promise.all([verify(token), verify(token)]);

    const statuses = responses.map((response) => response.status).sort((a, b) => a - b);

    expect(statuses).toEqual([200, 400]);

    expect(await db.select().from(emailVerificationTokens)).toHaveLength(0);
  });

  it("should enforce verification rate limits", async () => {
    for (let i = 0; i < 10; i++) {
      await verify("invalid-token").expect(400);
    }

    await verify("invalid-token").expect(429);
  });
});

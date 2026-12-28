import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { eq } from "drizzle-orm";
import app from "../../../src/app.ts";
import { db } from "../../../src/db/index.ts";
import { users, emailVerificationTokens } from "../../../src/db/schema.ts";
import { verifyPassword } from "../../../src/modules/auth/password.ts";
import { hashVerificationToken } from "../../../src/modules/auth/verification-token.ts";
import { sendVerificationEmail } from "../../../src/modules/auth/auth.email.ts";

describe("POST /api/auth/register", () => {
  const validInput = {
    username: "testuser",
    email: "test@example.com",
    password: "vR9!mK2#xP7@qL4$",
  };

  const register = (input = validInput) => request(app).post("/api/auth/register").send(input);

  it("should register a valid user", async () => {
    const response = await register();

    expect(response.status).toBe(201);

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    expect(user).toBeDefined();
    expect(user?.username).toBe(validInput.username);
    expect(user?.email).toBe(validInput.email);
    expect(user?.role).toBe("READ");
    expect(user?.emailVerifiedAt).toBeNull();
  });

  it("should store a password hash instead of plaintext", async () => {
    await register().expect(201);

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    expect(user).toBeDefined();

    const passwordHash = user!.passwordHash;

    expect(passwordHash).not.toBe(validInput.password);
    expect(passwordHash).toMatch(/^\$argon2id\$/);

    expect(await verifyPassword(validInput.password, passwordHash)).toBe(true);
  });

  it("should store a hashed verification token and send an email", async () => {
    await register().expect(201);

    expect(sendVerificationEmail).toHaveBeenCalledOnce();

    expect(sendVerificationEmail).toHaveBeenCalledWith(validInput.email, expect.stringMatching(/^[a-f0-9]{64}$/));

    const token = vi.mocked(sendVerificationEmail).mock.calls[0]![1];

    const [user] = await db.select().from(users).where(eq(users.email, validInput.email));

    const [verification] = await db
      .select()
      .from(emailVerificationTokens)
      .where(eq(emailVerificationTokens.userId, user!.id));

    expect(verification).toBeDefined();
    expect(verification?.tokenHash).not.toBe(token);
    expect(verification?.tokenHash).toBe(hashVerificationToken(token));

    expect(verification!.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("should reject duplicate usernames", async () => {
    await register().expect(201);

    await register({
      ...validInput,
      email: "another@example.com",
    }).expect(409);

    expect(await db.select().from(users)).toHaveLength(1);
    expect(sendVerificationEmail).toHaveBeenCalledOnce();
  });

  it("should reject duplicate email addresses", async () => {
    await register().expect(201);

    await register({
      ...validInput,
      username: "anotheruser",
    }).expect(409);

    expect(await db.select().from(users)).toHaveLength(1);
    expect(sendVerificationEmail).toHaveBeenCalledOnce();
  });

  it("should reject weak passwords", async () => {
    await register({
      ...validInput,
      password: "123456789012345",
    }).expect(400);

    expect(await db.select().from(users)).toHaveLength(0);
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should reject invalid email addresses", async () => {
    await register({
      ...validInput,
      email: "invalid-email",
    }).expect(400);

    expect(await db.select().from(users)).toHaveLength(0);
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should reject unauthorized role assignment", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        ...validInput,
        role: "WRITE",
      })
      .expect(400);

    expect(await db.select().from(users)).toHaveLength(0);
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should not expose sensitive information in the response", async () => {
    const response = await register().expect(201);

    expect(response.body).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(response.body).not.toHaveProperty("token");
    expect(response.body).not.toHaveProperty("tokenHash");
  });

  it("should enforce registration rate limits", async () => {
    for (let i = 0; i < 5; i++) {
      await register({
        ...validInput,
        password: "weak",
      }).expect(400);
    }

    await register().expect(429);

    expect(await db.select().from(users)).toHaveLength(0);
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });
});

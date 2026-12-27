import { db } from "../../db/index.ts";
import { users, emailVerificationTokens } from "../../db/schema.ts";

import type { RegistrationInput } from "./auth.schema.ts";
import { hashPassword } from "./password.ts";
import { generateVerificationToken, hashVerificationToken } from "./verification-token.ts";
import { sendVerificationEmail } from "./auth.email.ts";
import { AppError } from "../../errors/AppError.ts";
import { and, eq, gt, isNull } from "drizzle-orm";

export async function registerUser(input: RegistrationInput): Promise<void> {
  const passwordHash = await hashPassword(input.password);
  const verification = generateVerificationToken();

  // Insert user data with hashed password into database
  await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        username: input.username,
        email: input.email,
        passwordHash,
      })
      .returning({
        id: users.id,
      });
    // Defensive safeguard
    if (!user) {
      throw new AppError(500, "User creation failed");
    }

    // Store the  verification token hash
    await tx.insert(emailVerificationTokens).values({
      userId: user.id,
      tokenHash: verification.tokenHash,
      expiresAt: verification.expiresAt,
    });
  });

  // Send verification email with the token
  await sendVerificationEmail(input.email, verification.token);
}

export async function verifyEmail(token: string): Promise<void> {
  const tokenHash = hashVerificationToken(token);

  // Check if the token is valid and not expired
  await db.transaction(async (tx) => {
    const [verification] = await tx
      .delete(emailVerificationTokens)
      .where(and(eq(emailVerificationTokens.tokenHash, tokenHash), gt(emailVerificationTokens.expiresAt, new Date())))
      .returning({
        userId: emailVerificationTokens.userId,
      });

    if (!verification) {
      throw new AppError(400, "Invalid or expired verification token");
    }

    // Mark the users's email as verified
    const [user] = await tx
      .update(users)
      .set({
        emailVerifiedAt: new Date(),
      })
      .where(and(eq(users.id, verification.userId), isNull(users.emailVerifiedAt)))
      .returning({
        id: users.id,
      });

    if (!user) {
      throw new AppError(400, "Unable to verify email address");
    }
  });
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const verification = generateVerificationToken();

  const [updatedToken] = await db
    .update(emailVerificationTokens)
    .set({
      tokenHash: verification.tokenHash,
      expiresAt: verification.expiresAt,
      createdAt: new Date(),
    })
    .where(
      eq(
        emailVerificationTokens.userId,
        db
          .select({ id: users.id })
          .from(users)
          .where(and(eq(users.email, email), isNull(users.emailVerifiedAt))),
      ),
    )
    .returning({
      userId: emailVerificationTokens.userId,
    });

  if (!updatedToken) {
    return;
  }

  await sendVerificationEmail(email, verification.token);
}

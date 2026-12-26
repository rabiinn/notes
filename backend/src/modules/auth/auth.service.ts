import { db } from "../../db/index.ts";
import { users, emailVerificationTokens } from "../../db/schema.ts";

import type { RegistrationInput } from "./auth.schema.ts";
import { hashPassword } from "./password.ts";
import { generateVerificationToken } from "./verification-token.ts";
import { sendVerificationEmail } from "./auth.email.ts";
import { AppError } from "../../errors/AppError.ts";

export async function registerUser(input: RegistrationInput): Promise<void> {
  const passwordHash = await hashPassword(input.password);
  const verification = generateVerificationToken();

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

    if (!user) {
      throw new AppError(500, "User creation failed");
    }

    await tx.insert(emailVerificationTokens).values({
      userId: user.id,
      tokenHash: verification.tokenHash,
      expiresAt: verification.expiresAt,
    });
  });

  await sendVerificationEmail(input.email, verification.token);
}

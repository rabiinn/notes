import { z } from "zod";
import { checkPasswordStrength, MIN_PASSWORD_SCORE } from "./password-strength.ts";

export const registrationSchema = z
  .strictObject({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(32)
      .regex(/^[a-z0-9_]+$/, "Username may only contain letters, numbers and underscores"),

    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),

    password: z
      .string()
      .min(15, "Password must contain at least 15 characters")
      .max(128, "Password must not exceed 128 characters"),
  })
  .superRefine((data, ctx) => {
    if (data.password.length < 15 || data.password.length > 128) {
      return;
    }
    const result = checkPasswordStrength(data.password, [data.username, data.email]);
    if (result.score < MIN_PASSWORD_SCORE) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "Password is too weak. Choose a stronger password.",
      });
    }
  });
export const emailVerificationSchema = z.strictObject({
  token: z.string().regex(/^[a-f0-9]{64}$/),
});

export const resendVerificationSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
});

export type EmailVerificationInput = z.infer<typeof emailVerificationSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;

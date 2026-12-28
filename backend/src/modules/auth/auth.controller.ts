import type { Request, Response } from "express";
import { registrationSchema, emailVerificationSchema, resendVerificationSchema } from "./auth.schema.ts";
import { registerUser, verifyEmail, resendVerificationEmail } from "./auth.service.ts";

export async function register(req: Request, res: Response): Promise<void> {
  const input = registrationSchema.parse(req.body);

  await registerUser(input);

  res.status(201).json({
    message: "Registration successful. Please verify your email address.",
  });
}

export async function verify(req: Request, res: Response): Promise<void> {
  const { token } = emailVerificationSchema.parse(req.body);

  await verifyEmail(token);

  res.status(200).json({
    message: "Email verified successfully",
  });
}

export async function resendVerification(req: Request, res: Response): Promise<void> {
  const { email } = resendVerificationSchema.parse(req.body);

  await resendVerificationEmail(email);

  res.status(202).json({
    message: "If an unverified account exists, a verification email will be sent.",
  });
}

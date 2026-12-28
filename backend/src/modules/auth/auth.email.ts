import { mailer } from "../../lib/mailer.ts";
import { env } from "../../config/env.ts";

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const verificationUrl = new URL("/verify-email", env.APP_URL);

  verificationUrl.hash = new URLSearchParams({
    token,
  }).toString();

  await mailer.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: "Verify your Notes account",
    text: [
      "Thank you for registering with Notes.",
      "",
      "Verify your email address using the following link:",
      verificationUrl.toString(),
      "",
      "This link expires in 24 hours.",
      "",
      "If you did not register, you can ignore this email.",
    ].join("\n"),
  });
}

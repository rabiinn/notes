import { api } from "../../lib/api";
import type { RegistrationInput } from "./auth.schema";

type RegistrationResponse = {
  message: string;
};
type EmailVerificationResponse = {
  message: string;
};

type ResendVerificationResponse = {
  message: string;
};

export function registerUser(input: RegistrationInput): Promise<RegistrationResponse> {
  return api<RegistrationResponse>("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function verifyEmail(token: string): Promise<EmailVerificationResponse> {
  return api<EmailVerificationResponse>("/auth/verify-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
  });
}

export function resendVerificationEmail(email: string): Promise<ResendVerificationResponse> {
  return api<ResendVerificationResponse>("/auth/resend-verification", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });
}

import { api } from "../../lib/api";
import type { RegistrationInput } from "./auth.schema";

type RegistrationResponse = {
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

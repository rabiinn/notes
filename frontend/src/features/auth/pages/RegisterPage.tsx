import { useState } from "react";
import type { SubmitEvent } from "react";
import { Link } from "react-router";

import { registrationSchema } from "../auth.schema";
import { registerUser } from "../auth.api";
import { checkPasswordStrength } from "../password.strength";
import { ApiError } from "../../../lib/api";
import PasswordStrength from "../components/PasswordStrength";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const score =
    password.length > 0 && password.length <= 128
      ? checkPasswordStrength(password, [username.trim().toLowerCase(), email.trim().toLowerCase()]).score
      : 0;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || success) return;

    setError("");

    const result = registrationSchema.safeParse({
      username,
      email,
      password,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setIsSubmitting(true);

    try {
      await registerUser(result.data);
      setSuccess(true);
      setPassword("");
      setShowPassword(false);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-8">
        <h1 className="text-center text-2xl font-semibold">Create an account</h1>

        {success ? (
          <div className="space-y-4">
            <p role="status" className="text-green-700">
              Registration successful. Please check your email to verify your account.
            </p>

            <p className="text-sm text-gray-600">
              Didn't receive the email?{" "}
              <Link to="/resend-verification" className="text-blue-600 underline">
                Request a new verification link
              </Link>
            </p>

            <Link to="/login" className="text-blue-600 underline">
              Go to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="username">Username</label>

              <input
                id="username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={32}
                required
                className="w-full rounded-md border p-2"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                required
                className="w-full rounded-md border p-2"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password">Password</label>

              <div className="flex gap-2">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={128}
                  required
                  className="min-w-0 flex-1 rounded-md border p-2"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="rounded-md border px-3 text-sm">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <PasswordStrength score={score} passwordLength={password.length} />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-gray-900 p-2 text-white disabled:opacity-50">
              {isSubmitting ? "Registering..." : "Create account"}
            </button>

            <p className="text-center text-sm">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 underline">
                Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

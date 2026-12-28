import { useState } from "react";
import type { SubmitEvent } from "react";
import { Link } from "react-router";

import { resendVerificationSchema } from "../auth.schema";
import { resendVerificationEmail } from "../auth.api";
import { ApiError } from "../../../lib/api";

export default function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || success) return;

    setError("");

    const result = resendVerificationSchema.safeParse({
      email,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid email");
      return;
    }

    setIsSubmitting(true);

    try {
      await resendVerificationEmail(result.data.email);
      setSuccess(true);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Request failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-8">
        <h1 className="text-center text-2xl font-semibold">Resend verification email</h1>

        {success ? (
          <p role="status" className="text-green-700">
            If an unverified account exists, a verification email will be sent.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-600">Enter your email address to request a new verification link.</p>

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

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-gray-900 p-2 text-white disabled:opacity-50">
              {isSubmitting ? "Sending..." : "Resend verification email"}
            </button>
          </form>
        )}

        <div className="text-center text-sm">
          <Link to="/login" className="text-blue-600 underline">
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { verifyEmail } from "../auth.api";
import { ApiError } from "../../../lib/api";

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = new URLSearchParams(location.hash.slice(1)).get("token");

  const validToken = token !== null && /^[a-f0-9]{64}$/.test(token);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleVerify() {
    if (!token || !validToken || isSubmitting || success) {
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await verifyEmail(token);
      setSuccess(true);

      navigate("/verify-email", { replace: true });
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold">Verify your email</h1>

        {success ? (
          <p role="status" className="text-green-700">
            Email verified successfully. You can now log in.
          </p>
        ) : !validToken ? (
          <p role="alert" className="text-red-600">
            Invalid or missing verification token.
          </p>
        ) : (
          <>
            <p className="text-gray-600">Confirm your email address to activate your account.</p>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleVerify}
              disabled={isSubmitting}
              className="w-full rounded-md bg-gray-900 p-2 text-white disabled:opacity-50">
              {isSubmitting ? "Verifying..." : "Verify email"}
            </button>
          </>
        )}

        <div className="space-y-3 text-sm">
          {!success && (
            <p>
              Didn't receive an email or has your link expired?{" "}
              <Link to="/resend-verification" className="text-blue-600 underline">
                Request a new verification link
              </Link>
            </p>
          )}

          <Link to="/login" className="text-blue-600 underline">
            {success ? "Go to login" : "Back to login"}
          </Link>
        </div>
      </div>
    </main>
  );
}

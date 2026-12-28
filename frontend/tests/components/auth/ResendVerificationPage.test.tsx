import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import ResendVerificationPage from "../../../src/features/auth/pages/ResendVerificationPage";
import { resendVerificationEmail } from "../../../src/features/auth/auth.api";
import { ApiError } from "../../../src/lib/api";

vi.mock("../../../src/features/auth/auth.api", () => ({
  resendVerificationEmail: vi.fn(),
}));

describe("ResendVerificationPage", () => {
  const validEmail = "test@example.com";

  const genericMessage = "If an unverified account exists, a verification email will be sent.";

  function renderPage() {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ResendVerificationPage />
      </MemoryRouter>,
    );

    return user;
  }

  it("should render the resend verification form", () => {
    renderPage();

    expect(screen.getByRole("textbox", { name: /email/i })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /resend/i })).toBeInTheDocument();
  });

  it("should reject invalid email addresses", async () => {
    const user = renderPage();

    await user.type(screen.getByRole("textbox", { name: /email/i }), "invalid-email");

    await user.click(screen.getByRole("button", { name: /resend/i }));

    expect(resendVerificationEmail).not.toHaveBeenCalled();
  });

  it("should submit a valid email address", async () => {
    vi.mocked(resendVerificationEmail).mockResolvedValueOnce({
      message: genericMessage,
    });

    const user = renderPage();

    await user.type(screen.getByRole("textbox", { name: /email/i }), validEmail);

    await user.click(screen.getByRole("button", { name: /resend/i }));

    expect(resendVerificationEmail).toHaveBeenCalledExactlyOnceWith(validEmail);

    expect(await screen.findByText(genericMessage)).toBeInTheDocument();
  });

  it("should display an API error", async () => {
    vi.mocked(resendVerificationEmail).mockRejectedValueOnce(new ApiError(429, "Too many requests. Try again later."));

    const user = renderPage();

    await user.type(screen.getByRole("textbox", { name: /email/i }), validEmail);

    await user.click(screen.getByRole("button", { name: /resend/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Too many requests. Try again later.");
  });

  it("should prevent duplicate submissions", async () => {
    let resolveResend!: (value: { message: string }) => void;

    vi.mocked(resendVerificationEmail).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveResend = resolve;
      }),
    );

    const user = renderPage();

    await user.type(screen.getByRole("textbox", { name: /email/i }), validEmail);

    const submitButton = screen.getByRole("button", {
      name: /resend/i,
    });

    await user.click(submitButton);

    expect(submitButton).toBeDisabled();

    await user.click(submitButton);

    expect(resendVerificationEmail).toHaveBeenCalledOnce();

    resolveResend({
      message: genericMessage,
    });

    expect(await screen.findByText(genericMessage)).toBeInTheDocument();
  });

  it("should provide a link back to login", () => {
    renderPage();

    expect(screen.getByRole("link", { name: /login|log in/i })).toHaveAttribute("href", "/login");
  });
});

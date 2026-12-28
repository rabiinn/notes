import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import VerifyEmailPage from "../../../src/features/auth/pages/VerifyEmailPage";
import { verifyEmail } from "../../../src/features/auth/auth.api";
import { ApiError } from "../../../src/lib/api";

vi.mock("../../../src/features/auth/auth.api", () => ({
  verifyEmail: vi.fn(),
}));

describe("VerifyEmailPage", () => {
  const validToken = "a".repeat(64);

  function renderPage(url = `/verify-email#token=${validToken}`) {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={[url]}>
        <VerifyEmailPage />
      </MemoryRouter>,
    );

    return user;
  }

  it("should render the verification button for a valid token", () => {
    renderPage();

    expect(screen.getByRole("button", { name: /verify email/i })).toBeInTheDocument();
  });

  it("should reject a missing token", () => {
    renderPage("/verify-email");

    expect(screen.getByRole("alert")).toBeInTheDocument();

    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("should reject a malformed token", () => {
    renderPage("/verify-email#token=invalid-token");

    expect(screen.getByRole("alert")).toBeInTheDocument();

    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("should not verify automatically when opening the page", () => {
    renderPage();

    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("should verify the email after explicit confirmation", async () => {
    vi.mocked(verifyEmail).mockResolvedValueOnce({
      message: "Email verified successfully",
    });

    const user = renderPage();

    await user.click(screen.getByRole("button", { name: /verify email/i }));

    expect(verifyEmail).toHaveBeenCalledExactlyOnceWith(validToken);

    expect(await screen.findByRole("status")).toHaveTextContent(/verified/i);
  });

  it("should display an error for an expired token", async () => {
    vi.mocked(verifyEmail).mockRejectedValueOnce(new ApiError(400, "Invalid or expired verification token"));

    const user = renderPage();

    await user.click(screen.getByRole("button", { name: /verify email/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid or expired verification token");
  });

  it("should prevent duplicate verification requests", async () => {
    let resolveVerification!: (value: { message: string }) => void;

    vi.mocked(verifyEmail).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveVerification = resolve;
      }),
    );

    const user = renderPage();

    const button = screen.getByRole("button", {
      name: /verify email/i,
    });

    await user.click(button);

    expect(button).toBeDisabled();

    await user.click(button);

    expect(verifyEmail).toHaveBeenCalledOnce();

    resolveVerification({
      message: "Email verified successfully",
    });

    expect(await screen.findByRole("status")).toHaveTextContent(/verified/i);
  });
});

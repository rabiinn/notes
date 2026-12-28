import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import RegisterPage from "../../../src/features/auth/pages/RegisterPage";
import { registerUser } from "../../../src/features/auth/auth.api";
import { ApiError } from "../../../src/lib/api";

vi.mock("../../../src/features/auth/auth.api", () => ({
  registerUser: vi.fn(),
}));

describe("RegisterPage", () => {
  const validInput = {
    username: "testuser",
    email: "test@example.com",
    password: "vR9!mK2#xP7@qL4$",
  };

  function renderPage() {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    return user;
  }

  async function fillForm(user: ReturnType<typeof userEvent.setup>, input = validInput) {
    await user.type(screen.getByLabelText(/^username$/i), input.username);

    await user.type(screen.getByLabelText(/^email address$/i), input.email);

    await user.type(screen.getByLabelText(/^password$/i), input.password);
  }

  it("should render the registration form", () => {
    renderPage();

    expect(screen.getByLabelText(/^username$/i)).toBeInTheDocument();

    expect(screen.getByLabelText(/^email address$/i)).toBeInTheDocument();

    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /^create account$/i })).toBeInTheDocument();
  });

  it("should hide the password by default", () => {
    renderPage();

    expect(screen.getByLabelText(/^password$/i)).toHaveAttribute("type", "password");
  });

  it("should toggle password visibility", async () => {
    const user = renderPage();
    const passwordInput = screen.getByLabelText(/^password$/i);

    await user.click(screen.getByRole("button", { name: /show/i }));

    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: /hide/i }));

    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("should reject weak passwords without calling the API", async () => {
    const user = renderPage();

    await fillForm(user, {
      ...validInput,
      password: "123456789012345",
    });

    await user.click(screen.getByRole("button", { name: /^create account$/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    expect(registerUser).not.toHaveBeenCalled();
  });

  it("should submit valid registration data", async () => {
    vi.mocked(registerUser).mockResolvedValueOnce({
      message: "Registration successful. Please verify your email address.",
    });

    const user = renderPage();

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: /^create account$/i }));

    expect(registerUser).toHaveBeenCalledExactlyOnceWith(validInput);

    expect(await screen.findByText(/registration successful/i)).toBeInTheDocument();
  });

  it("should display an API error", async () => {
    vi.mocked(registerUser).mockRejectedValueOnce(new ApiError(409, "This item already exists"));

    const user = renderPage();

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: /^create account$/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("This item already exists");
  });

  it("should disable submission while registration is pending", async () => {
    let resolveRegistration!: (value: { message: string }) => void;

    vi.mocked(registerUser).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRegistration = resolve;
      }),
    );

    const user = renderPage();

    await fillForm(user);

    const submitButton = screen.getByRole("button", {
      name: /^create account$/i,
    });

    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent("Registering...");

    await user.click(submitButton);

    expect(registerUser).toHaveBeenCalledOnce();

    resolveRegistration({
      message: "Registration successful. Please verify your email address.",
    });

    expect(await screen.findByRole("status")).toHaveTextContent(/registration successful/i);
  });
});

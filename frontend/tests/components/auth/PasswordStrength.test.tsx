import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import PasswordStrength from "../../../src/features/auth/components/PasswordStrength";

describe("PasswordStrength", () => {
  it.each([
    [0, "Very weak"],
    [1, "Weak"],
    [2, "Fair"],
    [3, "Strong"],
    [4, "Very strong"],
  ])("should display the correct label for score %i", (score, label) => {
    render(<PasswordStrength score={score} passwordLength={16} />);

    expect(screen.getByText(label, { exact: true })).toBeInTheDocument();
  });

  it("should update the strength label when the score changes", () => {
    const { rerender } = render(<PasswordStrength score={0} passwordLength={5} />);

    expect(screen.getByText("Very weak", { exact: true })).toBeInTheDocument();

    rerender(<PasswordStrength score={4} passwordLength={20} />);

    expect(screen.getByText("Very strong", { exact: true })).toBeInTheDocument();

    expect(screen.queryByText("Very weak", { exact: true })).not.toBeInTheDocument();
  });
});

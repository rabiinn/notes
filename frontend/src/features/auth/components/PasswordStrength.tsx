import { MIN_PASSWORD_SCORE } from "../password.strength";

type PasswordStrengthProps = {
  score: number;
  passwordLength: number;
};

const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];

const colors = ["bg-red-600", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-green-700"];

export default function PasswordStrength({ score, passwordLength }: PasswordStrengthProps) {
  const validLength = passwordLength >= 15 && passwordLength <= 128;

  const validStrength = score >= MIN_PASSWORD_SCORE;

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span>Password strength</span>
        <span>{labels[score]}</span>
      </div>

      <div className="flex gap-1" aria-hidden="true">
        {labels.map((label, index) => (
          <div
            key={label}
            className={`h-1.5 flex-1 rounded-full ${
              index <= score && passwordLength > 0 ? colors[score] : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      <ul className="space-y-1">
        <li className={validLength ? "text-green-700" : "text-gray-500"}>
          {validLength ? "✓" : "○"} Between 15 and 128 characters
        </li>

        <li className={validStrength ? "text-green-700" : "text-gray-500"}>
          {validStrength ? "✓" : "○"} Sufficient password strength
        </li>
      </ul>
    </div>
  );
}

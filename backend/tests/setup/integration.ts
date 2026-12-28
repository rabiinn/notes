import { beforeAll, beforeEach, afterAll, vi } from "vitest";

import { setupDatabase, resetDatabase, closeDatabase } from "./database.ts";
import {
  registrationLimiter,
  verificationLimiter,
  resendVerificationLimiter,
} from "../../src/modules/auth/auth.rate-limiter.ts";
vi.mock("../../src/modules/auth/auth.email.ts", () => ({
  sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
}));
beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await resetDatabase();
  registrationLimiter.resetKey("127.0.0.1");
  verificationLimiter.resetKey("127.0.0.1");
  resendVerificationLimiter.resetKey("127.0.0.1");
});

afterAll(async () => {
  await closeDatabase();
});

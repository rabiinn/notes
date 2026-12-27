import { rateLimit } from "express-rate-limit";

export const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    message: "Too many registration attempts. Try again later.",
  },
});

export const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    error: "Too many verification attempts. Try again later.",
  },
});

export const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    error: "Too many verification requests. Try again later.",
  },
});

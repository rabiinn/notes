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

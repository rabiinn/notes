import { Router } from "express";
import { register, verify, resendVerification } from "./auth.controller.ts";
import { registrationLimiter, verificationLimiter, resendVerificationLimiter } from "./authRatelimiter.ts";
export const authRouter = Router();

authRouter.post("/register", registrationLimiter, register);
authRouter.post("/verify-email", verificationLimiter, verify);
authRouter.post("/resend-verification", resendVerificationLimiter, resendVerification);

import { Router } from "express";
import { register, verify } from "./auth.controller.ts";
import { registrationLimiter, verificationLimiter } from "./authRatelimiter.ts";
export const authRouter = Router();

authRouter.post("/register", registrationLimiter, register);
authRouter.post("/verify-email", verificationLimiter, verify);

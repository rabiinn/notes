import { Router } from "express";
import { register } from "./auth.controller.ts";
import { registrationLimiter } from "./authRatelimiter.ts";
export const authRouter = Router();

authRouter.post("/register", registrationLimiter, register);

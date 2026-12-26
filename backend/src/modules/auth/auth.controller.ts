import type { Request, Response } from "express";

import { registrationSchema } from "./auth.schema.ts";
import { registerUser } from "./auth.service.ts";

export async function register(req: Request, res: Response): Promise<void> {
  const input = registrationSchema.parse(req.body);

  await registerUser(input);

  res.status(201).json({
    message: "Registration successful. Please verify your email address.",
  });
}

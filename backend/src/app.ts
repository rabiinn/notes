import express from "express";
import helmet from "helmet";
import { pool } from "./db/pool.ts";
import { authRouter } from "./modules/auth/auth.routes.ts";
import { errorHandler } from "./middleware/errorHandler.ts";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

app.get("/api/ready", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});

app.use("/api/auth", authRouter);

app.use((req, res) => {
  res.json({
    message: "Endpoint not found",
  });
});

app.use(errorHandler);

export default app;

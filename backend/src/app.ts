import express from "express";
import helmet from "helmet";
import { pool } from "./db/pool.ts";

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

app.use((req, res) => {
  res.json({
    message: "Endpoint not found",
  });
});

export default app;

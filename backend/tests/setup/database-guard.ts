import { env } from "../../src/config/env.ts";

export function assertTestDatabase(): void {
  if (env.NODE_ENV !== "test") {
    throw new Error("Database tests require NODE_ENV=test");
  }

  const databaseUrl = new URL(env.DATABASE_URL);

  const isTestDatabase =
    databaseUrl.hostname === "127.0.0.1" &&
    databaseUrl.port === "5433" &&
    databaseUrl.pathname === "/notes_test" &&
    databaseUrl.username === "notes_test";

  if (!isTestDatabase) {
    throw new Error("Unsafe database configuration. Expected the isolated test database.");
  }
}

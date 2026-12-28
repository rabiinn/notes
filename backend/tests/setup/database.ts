import { migrate } from "drizzle-orm/node-postgres/migrator";
import { sql } from "drizzle-orm";

import { db } from "../../src/db/index.ts";
import { pool } from "../../src/db/pool.ts";
import { assertTestDatabase } from "./database-guard.ts";

export async function setupDatabase(): Promise<void> {
  assertTestDatabase();

  await migrate(db, {
    migrationsFolder: "./drizzle",
  });
}

export async function resetDatabase(): Promise<void> {
  assertTestDatabase();

  await db.execute(sql`
    TRUNCATE TABLE email_verification_tokens, users
  `);
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}

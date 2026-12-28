import { beforeAll, beforeEach, afterAll } from "vitest";

import { setupDatabase, resetDatabase, closeDatabase } from "./database.ts";

beforeAll(async () => {
  await setupDatabase();
});

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

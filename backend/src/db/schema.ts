import { pgTable, pgEnum, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["READ", "WRITE"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  username: varchar("username", { length: 32 }).notNull().unique(),

  email: varchar("email", { length: 254 }).notNull().unique(),

  passwordHash: text("password_hash").notNull(),

  role: userRole("role").notNull().default("READ"),

  emailVerifiedAt: timestamp("email_verified_at", {
    withTimezone: true,
  }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
});

export const emailVerificationTokens = pgTable("email_verification_tokens", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, {
      onDelete: "cascade",
    }),

  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),

  expiresAt: timestamp("expires_at", {
    withTimezone: true,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
});

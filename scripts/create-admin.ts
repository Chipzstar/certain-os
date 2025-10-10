/**
 * Script to create the first admin user
 * Run with: pnpm create:admin
 */

import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as readline from "readline/promises";
import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { hash } from "bcrypt";

// Define tables inline to avoid import issues
const userTable = pgTable("certain-os_user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  role: text("role"),
  banned: boolean("banned"),
  banReason: text("banReason"),
  banExpires: timestamp("banExpires"),
});

const accountTable = pgTable("certain-os_account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull(),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

async function createAdmin() {
  // Get environment variables
  const databaseUrl = process.env.DATABASE_URL;
  const betterAuthSecret = process.env.BETTER_AUTH_SECRET;
  
  if (!databaseUrl) {
    console.error("❌ DATABASE_URL environment variable is not set");
    process.exit(1);
  }

  if (!betterAuthSecret) {
    console.error("❌ BETTER_AUTH_SECRET environment variable is not set");
    process.exit(1);
  }

  const conn = postgres(databaseUrl);
  const db = drizzle(conn);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    console.log("\n🔐 Create Admin User\n");

    const name = await rl.question("Full Name: ");
    const email = await rl.question("Email: ");
    const password = await rl.question("Password (min 8 characters): ");

    if (!name || !email || !password) {
      console.error("❌ All fields are required");
      await conn.end();
      process.exit(1);
    }

    if (password.length < 8) {
      console.error("❌ Password must be at least 8 characters");
      await conn.end();
      process.exit(1);
    }

    // Check if user already exists
    const existingUsers = await db
      .select()
      .from(userTable);

    const userExists = existingUsers.some((u) => u.email === email);
    if (userExists) {
      console.error("❌ User with this email already exists");
      await conn.end();
      process.exit(1);
    }

    const userId = randomUUID();
    const accountId = randomUUID();
    
    // Hash password using bcrypt (same as Better Auth)
    // Using 10 rounds which is Better Auth's default
    const hashedPassword = await hash(password, 10) as string;

    // Create user
    await db.insert(userTable).values({
      id: userId,
      name,
      email,
      emailVerified: true,
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create account with password
    void await db.insert(accountTable).values({
      id: accountId,
      accountId: email,
      providerId: "credential",
      userId,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("\n✅ Admin user created successfully!");
    console.log(`   Email: ${email}`);
    console.log(`   Role: admin\n`);
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
    process.exit(1);
  } finally {
    rl.close();
    await conn.end();
    process.exit(0);
  }
}

void createAdmin();

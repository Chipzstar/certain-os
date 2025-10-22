import postgres from "postgres";
import { env } from "../../src/env";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../../src/server/db/schema";

export const conn = postgres(env.DATABASE_URL);
export const db = drizzle(conn, { schema });

export type DB = typeof db;
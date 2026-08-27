import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import path from "path";
import * as schema from "./schema";

const isProduction = process.env.NODE_ENV === "production";
const tursoUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN;

const dbFile = path.resolve(process.cwd(), "sqlite.db").replace(/\\/g, "/");
const dbUrl = tursoUrl || `file:${dbFile}`;

export const client = createClient({
  url: dbUrl,
  authToken: tursoAuthToken,
});

// Auto-initialize tasks table if not exists
client
  .execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'todo'
    );
  `)
  .catch((err) => {
    console.error("Failed to ensure tasks table exists:", err);
  });

export const db = drizzle(client, { schema });

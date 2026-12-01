import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __zgPgClient?: ReturnType<typeof postgres>;
  __zgDrizzleDb?: PostgresJsDatabase<typeof schema>;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;

  if (!globalForDb.__zgPgClient) {
    // Disable prepared statements for Supabase Transaction Pooler (pgbouncer) compatibility
    globalForDb.__zgPgClient = postgres(connectionString, {
      prepare: false,
      max: 5,
    });
  }

  if (!globalForDb.__zgDrizzleDb) {
    globalForDb.__zgDrizzleDb = drizzle(globalForDb.__zgPgClient, { schema });
  }

  return globalForDb.__zgDrizzleDb;
}

import { loadLocalEnv } from "./loadEnv";
loadLocalEnv();

import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { getDb } from "./index";

async function runMigrations() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set in .env.local or .env.");
    process.exit(1);
  }

  const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  console.log(`Applying ${files.length} migration file(s) from ./supabase/migrations...`);

  for (const file of files) {
    const raw = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    const statements = raw
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const stmt of statements) {
      const safeStmt = stmt
        .replace(/^CREATE TABLE "/i, 'CREATE TABLE IF NOT EXISTS "')
        .replace(/ADD COLUMN "/gi, 'ADD COLUMN IF NOT EXISTS "');
      try {
        await db.execute(sql.raw(safeStmt));
      } catch (err: unknown) {
        const pgCode =
          typeof err === "object" && err !== null && "code" in err
            ? (err as { code?: string }).code
            : typeof err === "object" &&
                err !== null &&
                "cause" in err &&
                typeof (err as { cause?: { code?: string } }).cause === "object"
              ? (err as { cause?: { code?: string } }).cause?.code
              : undefined;

        // Ignore duplicate table (42P07), duplicate constraint/object (42710), or duplicate column (42701)
        if (pgCode === "42P07" || pgCode === "42710" || pgCode === "42701") {
          continue;
        }
        throw err;
      }
    }
  }

  // Ensure role column exists if user table was pre-created without it
  await db.execute(
    sql.raw(
      'ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "role" text DEFAULT \'customer\' NOT NULL;'
    )
  );

  console.log("Migrations applied successfully.");
  process.exit(0);
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});

import { defineConfig } from "drizzle-kit";
import { loadLocalEnv } from "./src/db/loadEnv";

loadLocalEnv();

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./supabase/migrations",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});

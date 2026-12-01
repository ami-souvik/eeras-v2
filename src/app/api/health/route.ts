import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";

export async function GET() {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      connected: false,
      mode: "local",
      message: "DATABASE_URL is not set; using local fallback state.",
    });
  }

  try {
    const db = getDb();
    await db?.execute(sql`SELECT 1`);
    return NextResponse.json({
      configured: true,
      connected: true,
      mode: "supabase",
    });
  } catch (error) {
    return NextResponse.json(
      {
        configured: true,
        connected: false,
        mode: "local",
        error: error instanceof Error ? error.message : "Database ping failed",
      },
      { status: 500 }
    );
  }
}

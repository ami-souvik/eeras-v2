import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user as userTable } from "@/db/auth-schema";
import { getAuth } from "@/lib/auth";

export async function GET() {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ authenticated: false, role: null });
  }

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      return NextResponse.json({ authenticated: false, role: null });
    }

    let role = (session.user as { role?: string }).role ?? "customer";
    const db = getDb();
    if (db) {
      const [dbUser] = await db
        .select({ role: userTable.role })
        .from(userTable)
        .where(eq(userTable.id, session.user.id))
        .limit(1);
      if (dbUser?.role) {
        role = dbUser.role;
      }
    }

    return NextResponse.json({
      authenticated: true,
      email: session.user.email,
      name: session.user.name,
      role,
    });
  } catch {
    return NextResponse.json({ authenticated: false, role: null });
  }
}

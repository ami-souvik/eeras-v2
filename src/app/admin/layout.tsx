import type { Metadata } from "next";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import "./admin-legacy.css";
import { getDb } from "@/db";
import { user as userTable } from "@/db/auth-schema";
import { getAuth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Eeras Admin",
  description: "Store management portal for Eeras.",
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = getAuth();
  let authEnabled = false;
  let initialUser: { name?: string; email?: string; role?: string } | null =
    null;

  if (auth) {
    try {
      const session = await auth.api.getSession({
        headers: await headers(),
      });
      authEnabled = true;
      if (session?.user) {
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
        initialUser = {
          name: session.user.name,
          email: session.user.email,
          role,
        };
      }
    } catch {
      // Tables may not be pushed yet; keep authEnabled false until db:migrate runs
      authEnabled = false;
    }
  }

  return (
    <AdminShell authEnabled={authEnabled} initialUser={initialUser}>
      {children}
    </AdminShell>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAuth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Zeyra Glow Admin",
  description: "Store management portal for Zeyra Glow.",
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
        initialUser = {
          name: session.user.name,
          email: session.user.email,
          role: (session.user as { role?: string }).role ?? "customer",
        };
      }
    } catch {
      // Tables may not be pushed yet; keep authEnabled false until db:push runs
      authEnabled = false;
    }
  }

  return (
    <AdminShell authEnabled={authEnabled} initialUser={initialUser}>
      {children}
    </AdminShell>
  );
}

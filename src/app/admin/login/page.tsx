"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "@/lib/auth-client";
import {
  AuthShell,
  Button,
  Field,
  Input,
  ShopifyBagIcon,
} from "@polaris-frame/ui";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn.email({
        email: email.trim(),
        password,
      });
      if (res.error) {
        setError(res.error.message || "Invalid admin credentials.");
        setLoading(false);
        return;
      }

      const meRes = await fetch("/api/admin/me", { cache: "no-store" });
      const me = await meRes.json();
      if (!me?.authenticated) {
        setError(
          "Session cookie was not stored. Check BETTER_AUTH_URL in .env.local."
        );
        setLoading(false);
        return;
      }
      if (me.role !== "admin") {
        setError(
          `Signed in as ${me.email}, but this account has role "${me.role}" instead of "admin".`
        );
        setLoading(false);
        return;
      }

      window.location.assign("/admin");
    } catch {
      setError(
        "Authentication service unavailable. Add DATABASE_URL to .env.local and run npm run db:migrate && npm run db:seed."
      );
      setLoading(false);
    }
  }

  return (
    <AuthShell
      brand={
        <>
          <ShopifyBagIcon size={22} />
          <span>Eeras Admin</span>
        </>
      }
      headerAction={
        <Link href="/" className="text-[#616161] no-underline hover:text-[#101010]">
          Storefront ↗
        </Link>
      }
      title="Log in"
      subtitle="Continue to Eeras store administration"
      footer={
        <>
          <span>Protected by Better Auth</span>
          <Link href="/login" className="text-[#101010] underline">
            Customer login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <Field label="Email" htmlFor="admin-email">
          <Input
            id="admin-email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@eeras.com"
          />
        </Field>

        <Field label="Password" htmlFor="admin-password">
          <Input
            id="admin-password"
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        {error ? (
          <p className="m-0 text-[12.5px] text-[#b91c1c]">{error}</p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="mt-1 h-9 w-full"
        >
          {loading ? "Signing in..." : "Continue to Admin"}
        </Button>
      </form>
    </AuthShell>
  );
}
